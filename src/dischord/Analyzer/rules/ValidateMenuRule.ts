import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { literalStringValue } from "../../../chord/BDOSchema";
import { ListNode, LiteralNode, TokenType } from "../../../chord/model/types";
import { isIdentificatorNode, listItems } from "../../../chord/ast.guards";
import { DisChordASTNode, DisChordNode, DisChordNodeType, DisChordODBNode, DisChordTokenType, MenuDeclarationNode, MessageNode } from "../../types";
import { MenuOptionLimits, MenuOptionSchema, MenuSchema } from "../../tables/schemas";
import { assertLiteralRange } from "../utils/assertLiteralRange";
import { ButtonRows } from "../../ButtonRows";

/**
 * A declared `menu` has from 1 to 25 options with different values and a range that fits them, and a
 * message takes declared menus, each one a row of the five it has.
 */
export class ValidateMenuRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    private static readonly MaxRows = 5;

    private readonly validator = this.createBDOValidator();

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        this.walkScoped(nodes, current => {
            if (current.type === DisChordTokenType.CREAR_MENU) this.validate((current as MenuDeclarationNode).body);
            if (current.type === DisChordTokenType.CREAR_MENSAJE) this.validateMessage(current as MessageNode);
        });
    }

    private validate (menu: DisChordODBNode): void {
        this.validator.validate(menu, MenuSchema);

        const list = menu.blocks['opciones'];
        if (list.type !== TokenType.LISTA) this.fail(`'opciones' es una lista escrita: opciones [ { etiqueta "..." } ]`, list.location);

        const options = (list as ListNode<DisChordNodeType, DisChordNode>).body;
        if (options.length < MenuOptionLimits.Min || options.length > MenuOptionLimits.Max) {
            this.fail(`Un menú tiene de ${MenuOptionLimits.Min} a ${MenuOptionLimits.Max} opciones, este tiene ${options.length}.`, list.location);
        }

        const values = new Set<string>();

        options.forEach(option => {
            if (option.type !== TokenType.BDO) this.fail(`Cada opción es un bloque: { etiqueta "..." valor "..." }`, option.location);

            const { blocks } = option as DisChordODBNode;
            this.validator.validate(option as DisChordODBNode, MenuOptionSchema);

            const value = literalStringValue<DisChordNodeType, DisChordNode>(blocks['valor'] ?? blocks['etiqueta']);
            if (value === undefined) return;
            if (values.has(value)) this.fail(`Dos opciones del menú tienen el valor '${value}'.`, option.location);

            values.add(value);
        });

        for (const key of [ 'minimo', 'maximo' ]) {
            const limit = menu.blocks[key] as LiteralNode<DisChordNodeType> | undefined;
            if (limit?.type === TokenType.LITERAL && Number(limit.value) > options.length) this.fail(`'${key}' no puede pasar del número de opciones (${options.length}).`, limit.location);
        }

        assertLiteralRange(menu, (message, at) => this.fail(message, at.location));
    }

    private validateMessage (node: MessageNode): void {
        const { blocks } = node.object;
        const menu = blocks['menu'];
        if (!menu) return;

        const menus = listItems<DisChordNodeType, DisChordNode>(menu);

        menus.forEach(item => {
            // an imported menu is a name of another file, as an imported button is
            if (!isIdentificatorNode(item)) {
                this.fail(`'menu' recibe un menú declarado: nuevo menu Categoria { ... } y luego 'menu Categoria'.`, item.location);
            }
        });

        const buttons = blocks['boton'];
        const list = buttons?.type === TokenType.LISTA ? buttons as ListNode<DisChordNodeType, DisChordNode> : undefined;
        const buttonRows = !buttons ? 0 : !list ? 1 : ButtonRows.isManualLayout(list) ? list.body.length : Math.ceil(list.body.length / ButtonRows.MAX_PER_ROW);

        if (menus.length + buttonRows > ValidateMenuRule.MaxRows) this.fail(`Un mensaje admite ${ValidateMenuRule.MaxRows} filas y cada menú ocupa una.`, menu.location);
    }
}
