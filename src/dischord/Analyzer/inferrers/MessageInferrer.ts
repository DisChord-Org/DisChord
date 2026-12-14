import { ASTNode, TokenTypeUnion } from "../../../chord/model/types";
import { DataType } from "../../../chord/model/DataType";
import { SubInferrer } from "../../../chord/Analyzer/inferrers/SubInferrer";
import { mensajeClass } from "../../corelib/classes/Mensaje";
import { DisChordNode, DisChordNodeType, DisChordTokenType } from "../../types";

/**
 * Infers `enviar mensaje {...}` as a `Mensaje`: every path of the `createMessage` helper gives back the
 * message it sent (a Seyfert `Message`, or a `WebhookMessage` in a slash command), and both have the
 * members of `Mensaje`. So `var m es enviar mensaje {...}` has its methods awaited and their arguments checked.
 */
export class MessageInferrer extends SubInferrer<DisChordNodeType, DisChordNode> {
    public static triggerToken: TokenTypeUnion<DisChordTokenType> | undefined = DisChordTokenType.CREAR_MENSAJE;

    /**
     * @override
     */
    public infer (_node: ASTNode<DisChordNodeType, DisChordNode>): DataType | undefined {
        return mensajeClass.receiver;
    }
}
