import { SubGenerator } from "../../../../chord/Generator/SubGenerator";
import { TokenTypeUnion } from "../../../../chord/model/types";
import { DisChordNode, DisChordNodeType, DisChordODBNode, DisChordTokenType, ModalDeclarationNode } from "../../../types";
import { ModalFieldSchema, ModalSchema } from "../../../tables/schemas";
import { VisitorHelpers } from "../VisitorHelpers";

/** Generates a declared form: `new Modal()` with a labelled text input per field. */
export default class ModalDeclarationVisitor extends SubGenerator<DisChordNodeType, DisChordNode> {
    public static triggerToken: TokenTypeUnion<DisChordTokenType> | undefined = DisChordTokenType.CREAR_MODAL;

    visit (node: ModalDeclarationNode): string {
        const resolver = VisitorHelpers.resolverFor(this.parent);
        const modal = resolver.resolve(node.body, ModalSchema);

        const fields = Object.entries((node.body.blocks['campos'] as DisChordODBNode).blocks).map(([ name, block ]) => {
            const field = resolver.resolve(block as DisChordODBNode, ModalFieldSchema);
            const input = [
                `new TextInput().setCustomId(${JSON.stringify(name)})`,
                `.setStyle(${VisitorHelpers.given(field['estilo']) ? field['estilo'] : 1})`,
                `.setRequired(${field['requerido']})`,
                VisitorHelpers.given(field['ejemplo']) ? `.setPlaceholder(${field['ejemplo']})` : '',
                VisitorHelpers.given(field['valor']) ? `.setValue(${field['valor']})` : '',
                VisitorHelpers.given(field['minimo']) || VisitorHelpers.given(field['maximo']) ? `.setLength({ min: ${field['minimo']}, max: ${field['maximo']} })` : ''
            ].join('');

            return `new Label().setLabel(${field['etiqueta']}).setComponent(${input})`;
        });

        return `new Modal().setCustomId(${modal['id']}).setTitle(${modal['titulo']}).setComponents([ ${fields.join(', ')} ])`;
    }
}
