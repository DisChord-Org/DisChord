import { SubGenerator } from "../../../../chord/Generator/SubGenerator";
import { ListNode, TokenTypeUnion } from "../../../../chord/model/types";
import { DisChordNode, DisChordNodeType, DisChordODBNode, DisChordTokenType, MenuDeclarationNode } from "../../../types";
import { MenuOptionSchema, MenuSchema } from "../../../tables/schemas";
import { VisitorHelpers } from "../VisitorHelpers";

/** Generates a declared selection menu: `new StringSelectMenu()` with its options. */
export default class MenuDeclarationVisitor extends SubGenerator<DisChordNodeType, DisChordNode> {
    public static triggerToken: TokenTypeUnion<DisChordTokenType> | undefined = DisChordTokenType.CREAR_MENU;

    visit (node: MenuDeclarationNode): string {
        const resolver = VisitorHelpers.resolverFor(this.parent);
        const menu = resolver.resolve(node.body, MenuSchema);

        const options = (node.body.blocks['opciones'] as unknown as ListNode<DisChordNodeType, DisChordNode>).body.map(block => {
            const option = resolver.resolve(block as DisChordODBNode, MenuOptionSchema);
            const value = VisitorHelpers.given(option['valor']) ? option['valor'] : option['etiqueta'];
            const description = VisitorHelpers.given(option['descripcion']) ? `.setDescription(${option['descripcion']})` : '';

            return `new StringSelectOption().setLabel(${option['etiqueta']}).setValue(${value})${description}`;
        });

        return [
            `new StringSelectMenu().setCustomId(${menu['id']})`,
            VisitorHelpers.given(menu['ejemplo']) ? `.setPlaceholder(${menu['ejemplo']})` : '',
            VisitorHelpers.given(menu['minimo']) || VisitorHelpers.given(menu['maximo']) ? `.setValuesLength({ min: ${menu['minimo']}, max: ${VisitorHelpers.given(menu['maximo']) ? menu['maximo'] : options.length} })` : '',
            `.setOptions([ ${options.join(', ')} ])`
        ].join('');
    }
}
