import { AnalysisRule } from "../AnalysisRule";
import { walkAST } from "../../walkAST";
import { UserMemberResolver } from "../utils/UserMemberResolver";
import { ASTNode, AccessNode, BaseNode, CallNode, FunctionNode, NewNode, TokenType } from "../../model/types";
import { isAccessNode, isIdentificatorNode } from "../../ast.guards";
import { AnyDataType, DataType, UnionDataType, UserClassDataType } from "../../model/DataType";
import { asyncRuntimeHelperNames } from "../../corelib";

/**
 * Decides, for every call, whether the generated JavaScript must `await` it, and records the
 * decision in the `SymbolTable` for `CallVisitor` to read — the analyzer decides, the generator
 * translates. Also rejects calling an async function or method from a function that isn't async,
 * which would otherwise emit an `await` that is a JavaScript syntax error. The top level of a
 * file may await, and so may the body of anything the dialect registers as an async scope owner
 * (e.g. dischord's commands and events).
 *
 * A method called through an object is resolved by the type of its receiver: an instance of a
 * class of this file, `esta` (the enclosing class) or `super` are looked up in that class and its
 * parents; a core library class awaits the static members it marks `async` (`Promesa.todas`), and an
 * instance of one the instance members it marks `async` (`mensaje.borrar()`, also on
 * `Mensaje|indefinido`); a receiver of any other known type never awaits. A receiver of a union type awaits if some class of the union declares the method and every
 * one that does marks it async. A receiver of unknown type (or `cualquiera`) awaits only if every class of the file declaring a method of
 * that name marks it async, and at least one does.
 *
 * Runs after every variable's type is resolved, walking the tree with the same scopes as the
 * earlier passes.
 */
export class ResolveAwaitedCallsRule<T extends string, N extends BaseNode<T>> extends AnalysisRule<T, N> {
    private readonly members: UserMemberResolver<T> = new UserMemberResolver(this.context);

    /**
     * Whether each enclosing function-like body (innermost last) may `await`. Empty at the top level.
     */
    private readonly callers: boolean[] = [];

    /**
     * The calls that must not be awaited just for reaching plain JavaScript: the one whose result
     * another call goes on from (`f().then(...)`), the ones a `nuevo` builds with and the ones in settings.
     */
    private readonly chained: WeakSet<CallNode<T, N>> = new WeakSet();

    /**
     * @override
     */
    check (nodes: ASTNode<T, N>[]): void {
        this.walkScoped(nodes, current => this.enter(current), current => this.exit(current));
    }

    private enter (node: ASTNode<T, N>): void {
        const symbolTable = this.context.symbolTable;

        if (symbolTable.isCallable(node)) {
            if (node.type === TokenType.Funcion) this.callers.push(!!(node as FunctionNode<T, N>).metadata.isAsync);
            else if (node.type === TokenType.Clase) this.callers.push(false);
            else this.callers.push(symbolTable.hasAsyncBody(node));
        }

        // seen before the calls inside them
        this.declarativeParts(node).forEach(part => walkAST<T, N>(part, inner => {
            if (inner.type === TokenType.LLAMADA) this.chained.add(inner as CallNode<T, N>);
        }));
        if (node.type === TokenType.Nuevo) this.chain((node as NewNode<T, N>).object);
        if (node.type === TokenType.LLAMADA) {
            this.chain((node as CallNode<T, N>).object);
            this.resolve(node as CallNode<T, N>);
        }

        const awaitingMessage = this.awaitingConstruct(node);
        if (awaitingMessage !== undefined) this.assertMayAwait(awaitingMessage, node.location);
    }

    /**
     * Hook for a dialect whose constructs, not being calls, are emitted with a fixed `await`
     * (dischord's `enviar mensaje`): the same rule applies to them as to an awaited call.
     * @param {ASTNode<T, N>} node - Any node of the tree.
     * @returns {string | undefined} The error to report if the node awaits and can't be used from a function that isn't async, or `undefined` if it doesn't await.
     * @protected
     */
    protected awaitingConstruct (node: ASTNode<T, N>): string | undefined {
        return undefined;
    }

    /**
     * @param {string} message - The error to report.
     * @param {BaseNode<T>['location']} location - Where.
     * @throws {DisChordError} If the innermost enclosing function-like body can't `await`.
     * @private
     */
    private assertMayAwait (message: string, location: BaseNode<T>['location']): void {
        if (this.callers.length > 0 && !this.callers[this.callers.length - 1]) this.fail(message, location);
    }

    private exit (node: ASTNode<T, N>): void {
        if (this.context.symbolTable.isCallable(node)) this.callers.pop();
    }

    /**
     * Decides one call and, if it is awaited, checks that its caller may await.
     * @throws {DisChordError} If an async function or method is called from a function that isn't async.
     */
    private resolve (call: CallNode<T, N>): void {
        const callee = call.object;
        let name: string;
        let awaited: boolean;

        if (isAccessNode(callee)) {
            name = callee.property;
            awaited = this.isAsyncMethod(callee);
        } else if (isIdentificatorNode(callee)) {
            name = callee.value;
            const helper = this.context.coreLib.resolveFunction(callee, this.context.symbolTable);
            
            this.context.symbolTable.marks.callees.set(call, helper ?? name);
            awaited = helper !== undefined
                ? asyncRuntimeHelperNames.has(helper)
                : !!this.context.symbolTable.lookup(name)?.metadata.isAsync;
        } else return;

        if (!awaited) {
            if (this.mayReturnPromise(call)) this.context.symbolTable.marks.awaited.set(call);
            return;
        }

        this.assertMayAwait(`Se llama a la función asíncrona '${name}' desde una función que no es asíncrona; márcala con @asincrono`, call.location);

        this.context.symbolTable.marks.awaited.set(call);
    }

    /**
     * Hook for a dialect: a method it adds that is async whatever holds the object, so a call to it on a value of
     * unknown type is awaited too. Not asked when a class of the file declares a method of that name.
     * @protected
     */
    protected isAsyncOnAnyReceiver (method: string): boolean {
        return false;
    }

    /**
     * Hook for a dialect: the parts of a node that are settings and not code, emitted where JavaScript
     * cannot wait (the description of a command). Calls into plain JavaScript there are left as written.
     * @protected
     */
    protected declarativeParts (node: ASTNode<T, N>): ASTNode<T, N>[] {
        return [];
    }

    /** Marks every call along the callee of something that goes on from it. */
    private chain (callee: ASTNode<T, N>): void {
        if (callee.type === TokenType.LLAMADA) this.chained.add(callee as CallNode<T, N>);

        const next = this.receiverOf(callee);
        if (next) this.chain(next);
    }

    /** What a call, an access or an index is applied to. */
    private receiverOf (node: ASTNode<T, N>): ASTNode<T, N> | undefined {
        const isStep = node.type === TokenType.LLAMADA || node.type === TokenType.ACCESO || node.type === TokenType.ACCESO_POR_INDICE;

        return isStep ? (node as unknown as { object: ASTNode<T, N> }).object : undefined;
    }

    /**
     * Whether a call reaches plain JavaScript (`existsSync()`, `fs.promises.readFile()`) from a place
     * that may await. It is awaited then, in case it gives a promise; from a function that isn't async it
     * is left as written, since most such calls give none.
     */
    private mayReturnPromise (call: CallNode<T, N>): boolean {
        if (this.chained.has(call) || (this.callers.length > 0 && !this.callers[this.callers.length - 1])) return false;

        let root: ASTNode<T, N> = call;
        for (let next = this.receiverOf(root); next; next = this.receiverOf(root)) root = next;

        return isIdentificatorNode(root) && !!this.context.symbolTable.lookup(root.value)?.metadata.isForeign;
    }

    /**
     * Whether a method called on a receiver of a union type is async: the members that aren't
     * classes of this file (primitives, core library classes, lists) are ignored, and it is awaited if
     * at least one class of the union declares the method and every one that does marks it async.
     */
    private isAsyncOnUnion (union: UnionDataType, method: string): boolean {
        const declared = union.members
            .filter((member): member is UserClassDataType => member instanceof UserClassDataType)
            .map(member => this.context.symbolTable.classes.findMember(member.name, method))
            .filter(symbol => symbol !== undefined);

        return declared.length > 0 && declared.every(symbol => symbol.metadata.isAsync);
    }

    /**
     * Whether every instance member of the core library a call on that type can reach is async.
     */
    private isAsyncCoreLibMethod (type: DataType, method: string): boolean {
        const found = this.context.coreLib.findInstanceMembers(type, method);

        return found.length > 0 && found.every(({ member }) => member.async);
    }

    /**
     * Whether `access` names an async method, from what its receiver is.
     */
    private isAsyncMethod (access: AccessNode<T, N>): boolean {
        const symbolTable = this.context.symbolTable;
        const receiver = access.object;

        // `esta`, `super` and a class of the file named directly are resolved without the receiver's type, and
        // never fall back to the checks below, even when the class or its parent is unknown.
        if (receiver.type === TokenType.Esta || receiver.type === TokenType.Super || (isIdentificatorNode(receiver) && symbolTable.classes.isUserClass(receiver.value))) {
            return !!this.members.resolve(access)?.metadata.isAsync;
        }

        if (isIdentificatorNode(receiver) && this.context.coreLib.isClassName(receiver.value) && !symbolTable.lookup(receiver.value)) {
            return !!this.context.coreLib.resolveStatic(access)?.member.async;
        }

        const imported = isIdentificatorNode(receiver) ? symbolTable.lookup(receiver.value)?.metadata.importedMembers?.get(access.property) : undefined;
        if (imported) return imported.isAsync;

        const type = this.inferrer.infer(receiver);
        if (type instanceof UserClassDataType) return !!this.members.resolve(access, type)?.metadata.isAsync;
        if (type && this.isAsyncCoreLibMethod(type, access.property)) return true;
        if (type instanceof UnionDataType) return this.isAsyncOnUnion(type, access.property);
        if (type && !(type instanceof AnyDataType)) return false;

        const candidates = symbolTable.classes.membersNamed(access.property);
        if (candidates.length === 0) return this.isAsyncOnAnyReceiver(access.property);

        return candidates.every(symbol => symbol.metadata.isAsync);
    }
}
