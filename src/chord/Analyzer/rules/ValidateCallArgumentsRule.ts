import { AnalysisRule } from "../AnalysisRule";
import { UserMemberResolver } from "../UserMemberResolver";
import { ASTNode, BaseNode, CallNode, CompilerMetadataKind, Symbol, SymbolKind, TokenType } from "../../model/types";
import { isAccessNode, isIdentificatorNode } from "../../ast.guards";
import { DataType, PrimitiveDataType } from "../../model/DataType";
import { CoreLibParameter } from "../../corelib/corelib.types";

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
        if (this.validateStatic(call)) return;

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

        const params: readonly CoreLibParameter[] = resolved.member.params ?? [];
        const rest = params.find(param => param.rest);

        call.params.forEach((argument, index) => this.checkArgument(argument, index, resolved.qualifiedName, (params[index] ?? rest)?.type));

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
