import { TokenTypeUnion } from "../../../chord/model/types";
import { ArrayDataType, ClassDataType, DataType } from "../../../chord/model/DataType";
import { SubInferrer } from "../../../chord/Analyzer/inferrers/SubInferrer";
import { DisChordClassesEnum } from "../../corelib/classes/DisChordClassesEnum";
import { ActionNode, DiscordAction, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType } from "../../types";

/**
 * Infers `leer mensajes {...}` as a list of `Mensaje`, so what is read has the barriers of a message:
 * above all, `borrar` is rejected inside a loop. The other actions are not typed.
 */
export class ActionInferrer extends SubInferrer<DisChordNodeType, DisChordNode> {
    public static triggerToken: TokenTypeUnion<DisChordTokenType> | undefined = DisChordTokenType.ACCION;

    /**
     * @override
     */
    public infer (node: DisChordASTNode): DataType | undefined {
        return (node as ActionNode).action === DiscordAction.LeerMensajes ? ArrayDataType.of(ClassDataType.of(DisChordClassesEnum.Mensaje)) : undefined;
    }
}
