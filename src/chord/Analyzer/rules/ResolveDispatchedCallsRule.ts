import { AnalysisRule } from "../AnalysisRule";
import { ASTNode, BaseNode, CallNode, NewNode, TokenType } from "../../model/types";
import { isCallNode, isAccessNode } from "../../ast.guards";
import { UnionDataType } from "../../model/DataType";
import { OpenReceiver } from "../utils/OpenReceiver";

/**
 * Decides how a method called on a receiver whose class is not known is emitted, and records the
 * decision in the `SymbolTable` for `CallVisitor` to read — the analyzer decides, the generator translates.
 * `c tipo texto|Mapa` doesn't say which class `c.tiene(x)` is a member of, so the call is either
 * emitted as the member every class of the union agrees on (`has`), or, when they differ, as a call
 * to a runtime helper that picks by what `c` really is when it runs (`chordTiene(c, x)`); see
 * `CoreLibDispatch.resolveUnionDispatch`. An open receiver (no type, `cualquiera`, see `OpenReceiver`)
 * gets a helper for every name the core library translates, so its own method wins over the JavaScript
 * one (`CoreLibDispatch.resolveUnknownDispatch`). Receivers of any other type are not touched, and
 * neither is what follows `nuevo`, a constructor.
 *
 * Runs after every variable's type is resolved, walking the tree with the same scopes as the
 * earlier passes, and before `RequiresRuntimeHelpersRule`, which imports the helpers it picks.
 */
export class ResolveDispatchedCallsRule<T extends string, N extends BaseNode<T>> extends AnalysisRule<T, N> {
    private readonly receivers: OpenReceiver<T> = new OpenReceiver(this.context);
    private readonly constructed: WeakSet<object> = new WeakSet();

    /**
     * @override
     */
    check (nodes: ASTNode<T, N>[]): void {
        this.walkScoped(nodes, current => this.enter(current));
    }

    private enter (node: ASTNode<T, N>): void {
        if (node.type === TokenType.Nuevo) this.constructed.add((node as NewNode<T, N>).object);
        if (isCallNode(node) && !this.constructed.has(node)) this.resolve(node);
    }

    private resolve (call: CallNode<T, N>): void {
        const callee = call.object;
        if (!isAccessNode(callee)) return;

        const receiverType = this.inferrer.infer(callee.object);
        const symbolTable = this.context.symbolTable;
        let dispatch;

        // an open receiver goes first: a union it can't vouch for is not resolved by its classes
        if (this.receivers.isOpen(callee, receiverType)) {
            dispatch = this.context.coreLibDispatch.resolveUnknownDispatch(callee);
        } else if (receiverType instanceof UnionDataType) {
            dispatch = this.context.coreLibDispatch.resolveUnionDispatch(callee, receiverType, className => !!symbolTable.classes.findMember(className, callee.property));
        }

        if (dispatch) symbolTable.marks.dispatches.set(call, dispatch);
    }
}
