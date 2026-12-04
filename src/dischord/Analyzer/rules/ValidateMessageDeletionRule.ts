import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { CallNode, TokenType } from "../../../chord/model/types";
import { isAccessNode } from "../../../chord/ast.guards";
import { DisChordClassesEnum } from "../../corelib/classes/DisChordClassesEnum";
import { DisChordASTNode, DisChordNode, DisChordNodeType } from "../../types";

/**
 * Rejects `mensaje.borrar()` inside a loop: deleting in series wipes a conversation, and a deletion
 * cannot be undone. Only a receiver known to be a `Mensaje` (or `Mensaje|indefinido`) is seen: a
 * `borrar` on a value of unknown type may be the one of a `Mapa` or a `Conjunto`.
 */
export class ValidateMessageDeletionRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    private static readonly Deletion = `${DisChordClassesEnum.Mensaje}.borrar`;

    /** How many loops enclose the node being visited. */
    private loops = 0;

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        this.walkScoped(nodes, current => {
                if (current.type === TokenType.BUCLE) this.loops++;
                if (current.type === TokenType.LLAMADA && this.loops > 0) this.validate(current as CallNode<DisChordNodeType, DisChordNode>);
            },
            current => {
                if (current.type === TokenType.BUCLE) this.loops--;
            }
        );
    }

    /**
     * @throws {DisChordError} If the call deletes a message.
     * @private
     */
    private validate (call: CallNode<DisChordNodeType, DisChordNode>): void {
        const callee = call.object;
        if (!isAccessNode(callee)) return;

        const receiverType = this.inferrer.infer(callee.object);
        if (!receiverType) return;

        const deletes = this.context.coreLib.findInstanceMembers(receiverType, callee.property)
            .some(({ qualifiedName }) => qualifiedName === ValidateMessageDeletionRule.Deletion);

        if (deletes) this.fail(
            `'borrar' un mensaje no puede usarse dentro de un bucle: borrar en serie vacía una conversación y no se puede deshacer`,
            call.location
        );
    }
}
