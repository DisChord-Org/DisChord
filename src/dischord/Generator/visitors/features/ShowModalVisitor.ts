import { SubGenerator } from "../../../../chord/Generator/SubGenerator";
import { TokenTypeUnion } from "../../../../chord/model/types";
import { DisChordNode, DisChordNodeType, DisChordTokenType, ShowModalNode } from "../../../types";

/**
 * Generates `mostrar modal`. In a command the interaction is the context's, which a prefix command does not have; in a
 * component and in `evento interaccion` it is `interaccion`, and in a collector callback its first parameter.
 */
export default class ShowModalVisitor extends SubGenerator<DisChordNodeType, DisChordNode> {
    public static triggerToken: TokenTypeUnion<DisChordTokenType> | undefined = DisChordTokenType.MOSTRAR_MODAL;

    visit (node: ShowModalNode): string {
        const modal = this.parent.visit(node.modal);

        if (!node.fromCommand) return `await ${node.interaction ?? 'interaccion'}.modal(${modal})`;

        const refusal = `new Error('Un modal solo se puede mostrar desde un comando slash, no desde uno con prefijo.')`;

        return `await (contexto.interaction ? contexto.interaction.modal(${modal}) : Promise.reject(${refusal}))`;
    }
}
