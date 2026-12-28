import { DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType } from "../../../types";
import { SubGenerator } from "../../../../chord/Generator/SubGenerator";
import { VisitorHelpers } from "../VisitorHelpers";
import { TokenTypeUnion } from "../../../../chord/model/types";
import { ButtonSchema } from "../../../tables/schemas";

/**
 * Generator class responsible for generating code related to message buttons in DisChord.
 */
export default class ButtonVisitor extends SubGenerator<DisChordNodeType, DisChordNode> {
    /**
     * The node type string that triggers the activation of this specific sub-generator.
     * @public
     * @static
     */
    public static triggerToken: TokenTypeUnion<DisChordTokenType> | undefined = undefined;

    /**
     * Entry point for button code generation.
     * Maps the BDO (Object Data Block) properties to their corresponding Button builder methods.
     * `id`/`etiqueta`/`estilo` are resolved straight from {@link ButtonSchema} — the same schema
     * the Analyzer's `ValidateButtonsRule` already validated this BDO against.
     * @param node The ODBNode containing button definitions.
     * @throws {DisChordError} See `VisitorHelpers.assertBDO`.
     * @returns A string representing the instantiation and configuration of a new Button.
     */
    visit (node: DisChordASTNode): string {
        VisitorHelpers.assertBDO(node);

        const resolver = VisitorHelpers.resolverFor(this.parent);
        const button = resolver.resolve(node, ButtonSchema);
        const resolvedEmoji = button['emoji'] ? `.setEmoji(${button['emoji']})` : '';

        return `
            new Button()
                .setCustomId(${button['id']})
                .setLabel(${button['etiqueta']})
                .setStyle(${button['estilo']})
                ${resolvedEmoji}
        `;
    }
}
