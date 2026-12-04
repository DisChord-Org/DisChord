import { AnalysisRule } from "../AnalysisRule";
import { UserMemberResolver } from "../UserMemberResolver";
import { ASTNode, BaseNode, CallNode, CompilerMetadataKind, Symbol, SymbolKind, TokenType } from "../../model/types";
import { isAccessNode, isIdentificatorNode } from "../../ast.guards";
import { ArrayDataType, DataType, PrimitiveDataType } from "../../model/DataType";
import { CoreLibParameter, ResolvedMember } from "../../corelib/corelib.types";

/**
 * Checks the arguments of a call against the signature of the function, method or constructor it
 * resolves to in the file, but only for one that declares some type (an annotated parameter or a
 * return type): a function with no annotation at all accepts any arguments, as the language
 * always has.
 *
 * Each argument must be assignable to its parameter's type; a parameter without a type, and an
 * argument of unknown type or `cualquiera`, are never rejected. The argument count must match the
 * parameter count, except that a missing argument is fine for a parameter without a type or whose
 * type admits `indefinido`. A call to a class (`nuevo Caja(...)`) is checked against its
 * constructor, or the nearest one it inherits, and `super(...)` against the constructor of the
 * parent class (also inherited if needed).
 *
 * A call to a static member of a core library class (`Archivo.leer(5)`) has its arguments checked
 * the same way against the parameters the table lists, when it lists them (the count is not
 * checked: the table does not say which ones are optional beyond the ones it marks).
 *
 * A call to a core library method of a list whose parameter takes elements of the receiver
 * (`lista.agregar(...)`) has those arguments checked against the element type of the list, but
 * only when the list comes from a variable or parameter declared with a type, as an assignment to
 * one of its elements is: a list whose type was inferred stays free to change.
 *
 * A call on an instance of a core library class to a method the table marks `checksArguments`
 * (`mensaje.responder(...)`) has its arguments and their number checked against its parameters. The
 * other instance methods are not checked.
 *
 * Walks the tree with the same scopes as the earlier passes, so the types of the locals passed as
 * arguments are resolved.
 */
export class ValidateCallArgumentsRule<T extends string, N extends BaseNode<T>> extends AnalysisRule<T, N> {
    private readonly members: UserMemberResolver<T> = new UserMemberResolver(this.context);

    /**
     * @override
     */
    check (nodes: ASTNode<T, N>[]): void {
        this.walkScoped(nodes, current => this.enter(current));
    }

    private enter (node: ASTNode<T, N>): void {
        if (node.type === TokenType.LLAMADA) this.validate(node as CallNode<T, N>);
    }

    /**
     * Resolves the callee of `call` to a declaration with a signature and checks the arguments.
     * @throws {DisChordError} If an argument's type or the argument count contradicts the signature.
     */
    private validate (call: CallNode<T, N>): void {
        if (this.validateStatic(call) || this.validateListElements(call) || this.validateCheckedMethod(call)) return;

        const resolved = this.resolve(call);
        const signature = resolved?.symbol.signature;
        if (!resolved || !signature) return;

        if (!signature.annotated) return;

        const { name } = resolved;
        const expected = signature.params.length;

        call.params.forEach((argument, index) => this.checkArgument(argument, index, name, signature.params[index]));

        const missing = signature.params.slice(call.params.length).some(type => type && !type.isAssignableFrom(PrimitiveDataType.Indefinido));

        if (call.params.length > expected || missing) this.fail(`'${name}' espera ${expected} argumento(s) pero se le pasaron ${call.params.length}`, call);
    }

    /**
     * @throws {DisChordError} If the argument does not fit the type of its parameter.
     * @private
     */
    private checkArgument (argument: ASTNode<T, N>, index: number, name: string, parameterType: DataType | undefined): void {
        const argumentType = this.inferrer.infer(argument);

        if (parameterType && argumentType && !parameterType.isAssignableFrom(argumentType)) {
            this.fail(`El argumento ${index + 1} de '${name}' es de tipo '${argumentType.format()}', se esperaba '${parameterType.format()}'`, argument);
        }
    }

    /**
     * Checks each argument of a call to a core library member against the parameter it is passed to,
     * the `rest` one taking every argument past the listed ones.
     * @param expected - The type the argument of a parameter has to fit, or `undefined` to leave it unchecked.
     * @throws {DisChordError} If an argument does not fit.
     * @private
     */
    private checkCoreLibArguments (call: CallNode<T, N>, { member, qualifiedName }: ResolvedMember, expected: (param: CoreLibParameter) => DataType | undefined): void {
        const params: readonly CoreLibParameter[] = member.params ?? [];
        const rest = params.find(param => param.rest);

        call.params.forEach((argument, index) => {
            const param = params[index] ?? rest;
            if (param) this.checkArgument(argument, index, qualifiedName, expected(param));
        });
    }

    /**
     * Checks the arguments of a call to a static member of a core library class against its parameters.
     * @returns {boolean} `true` if the call is one, so it is not looked up among the file's own declarations.
     * @throws {DisChordError} If an argument's type contradicts the parameter's.
     * @private
     */
    private validateStatic (call: CallNode<T, N>): boolean {
        const callee = call.object;
        if (!isAccessNode(callee) || !isIdentificatorNode(callee.object) || this.context.symbolTable.lookup(callee.object.value)) return false;

        const resolved = this.context.coreLib.resolveStatic(callee);
        if (!resolved) return false;

        this.checkCoreLibArguments(call, resolved, param => param.type);

        return true;
    }

    /**
     * Checks the arguments a core library method of a list takes as elements of it against the element
     * type of the list, when the list is held by a variable or parameter declared with a type, or by an
     * element of one (`matriz[0].agregar(5)`).
     * @returns {boolean} `true` if the call is to a core library method of a list, so it is not looked up among the file's own declarations.
     * @throws {DisChordError} If such an argument does not fit the element type.
     * @private
     */
    private validateListElements (call: CallNode<T, N>): boolean {
        const callee = call.object;
        if (!isAccessNode(callee)) return false;

        const receiverType = this.inferrer.infer(callee.object);
        if (!(receiverType instanceof ArrayDataType)) return false;

        const resolved = this.context.coreLib.resolveInstanceMember(callee, receiverType);
        if (!resolved || resolved.isProperty) return false;

        if (this.isHeldByAnnotated(callee.object)) {
            this.checkCoreLibArguments(call, resolved, param => param.receiverElement ? receiverType.element : undefined);
        }

        return true;
    }

    /**
     * Checks a call to a core library instance method that asks for it (see `CoreLibMember.checksArguments`):
     * the type of each argument and how many there are.
     * @returns {boolean} `true` if the call is to one, so it is not looked up among the file's own declarations.
     * @throws {DisChordError} If an argument does not fit, one is missing or there are too many.
     * @private
     */
    private validateCheckedMethod (call: CallNode<T, N>): boolean {
        const callee = call.object;
        if (!isAccessNode(callee)) return false;

        const receiverType = this.inferrer.infer(callee.object);
        const found = receiverType ? this.context.coreLib.findInstanceMembers(receiverType, callee.property) : [];
        if (found.length === 0 || !found.every(({ member }) => member.checksArguments)) return false;

        const [ resolved ] = found;
        const params: readonly CoreLibParameter[] = resolved.member.params ?? [];
        const required = params.filter(param => !param.optional).length;

        this.checkCoreLibArguments(call, resolved, param => param.type);

        if (call.params.length < required || call.params.length > params.length) {
            const expected = required === params.length ? `${required}` : `de ${required} a ${params.length}`;
            this.fail(`'${resolved.qualifiedName}' espera ${expected} argumento(s) pero se le pasaron ${call.params.length}`, call);
        }

        return true;
    }

    /**
     * @returns The declaration `call` targets and the name to show for it, or `undefined` if it
     * isn't a function, method or class declared in the file.
     */
    private resolve (call: CallNode<T, N>): { symbol: Symbol; name: string } | undefined {
        const callee = call.object;
        const symbolTable = this.context.symbolTable;

        if (isIdentificatorNode(callee)) {
            const symbol = symbolTable.lookup(callee.value);

            if (symbol?.kind === SymbolKind.Function) return { symbol, name: callee.value };

            const constructor = symbol?.kind === SymbolKind.Class ? this.constructorOf(callee.value) : undefined;
            return constructor ? { symbol: constructor, name: callee.value } : undefined;
        }

        if (callee.type === TokenType.Super) {
            const currentClass = symbolTable.getMetadata<string>(CompilerMetadataKind.CurrentClass);
            const parent = currentClass === undefined ? undefined : symbolTable.classes.superClassOf(currentClass);
            const constructor = parent === undefined ? undefined : this.constructorOf(parent);

            return constructor && parent !== undefined ? { symbol: constructor, name: parent } : undefined;
        }

        if (!isAccessNode(callee)) return undefined;

        const symbol = this.members.resolve(callee, this.inferrer.infer(callee.object));
        return symbol?.kind === SymbolKind.Function ? { symbol, name: callee.property } : undefined;
    }

    /**
     * The constructor `nuevo` runs for a class: its own, or else the nearest one up its chain of
     * parents. A parent that isn't a class of the file ends the search, and a cycle in the chain
     * is cut, so a broken hierarchy leaves the call unchecked instead of hanging.
     * @param {string} className - A class of the file.
     * @returns {Symbol | undefined} The constructor, or `undefined` if no class of the chain declares one.
     */
    private constructorOf (className: string): Symbol | undefined {
        const classes = this.context.symbolTable.classes;

        for (const current of classes.chainOf(className)) {
            const own = classes.ownMember(current, current);
            if (own?.kind === SymbolKind.Function) return own;
        }

        return undefined;
    }
}
