import { isIdentificatorNode, listItems } from "../../../chord/ast.guards";
import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { ListNode, TokenType } from "../../../chord/model/types";
import { DisChordASTNode, DisChordNode, DisChordNodeType, DisChordODBNode, DisChordTokenType, ContainerDeclarationNode, MessageNode } from "../../types";
import { ContainerBlockSchema, ContainerSchema } from "../../tables/schemas";
import { ButtonSchema } from "../../tables/schemas";

/**
 * Validates every container (declared or written in `enviar mensaje { contenedor ... }`) and its blocks, and that a
 * message with one has no `contenido` nor `embed`, which Discord does not take together.
 */
export class ValidateContainerRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    private static readonly Kinds = [ 'texto', 'botones', 'menu', 'galeria', 'separador' ] as const;

    private readonly validator = this.createBDOValidator();

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        this.walkScoped(nodes, current => {
            if (current.type === DisChordTokenType.CREAR_CONTENEDOR) this.validate((current as ContainerDeclarationNode).body);
            if (current.type === DisChordTokenType.CREAR_MENSAJE) this.validateMessage(current as MessageNode);
        });
    }

    private validateMessage (node: MessageNode): void {
        const { blocks } = node.object;
        const container = blocks['contenedor'];
        if (!container) return;

        const clash = [ 'contenido', 'embed', 'boton', 'menu' ].find(key => blocks[key]);
        if (clash) this.fail(`Un mensaje con 'contenedor' no admite '${clash}': ponlo dentro, en 'bloques'.`, blocks[clash].location);

        listItems<DisChordNodeType, DisChordNode>(container).forEach(item => {
            if (item.type === TokenType.BDO) return this.validate(item as DisChordODBNode);

            this.validator.rejectPlainBlockValue(item, 'contenedor', 'un contenedor');
        });
    }

    private validate (container: DisChordODBNode): void {
        this.validator.validate(container, ContainerSchema);

        const list = container.blocks['bloques'];
        if (list.type !== TokenType.LISTA) this.fail(`'bloques' es una lista escrita: bloques [ { texto "..." } ]`, list.location);

        const blocks = (list as ListNode<DisChordNodeType, DisChordNode>).body;
        if (blocks.length === 0) this.fail(`Un contenedor necesita al menos un bloque.`, list.location);

        blocks.forEach(block => this.validateBlock(block));
    }

    private validateBlock (node: DisChordASTNode): void {
        if (node.type !== TokenType.BDO) this.fail(`Cada bloque es un bloque entre llaves: { texto "..." }`, node.location);

        const block = node as DisChordODBNode;
        this.validator.validate(block, ContainerBlockSchema);

        const kinds = ValidateContainerRule.Kinds.filter(kind => block.blocks[kind]);
        if (kinds.length !== 1) this.fail(`Cada bloque es una sola cosa: ${ValidateContainerRule.Kinds.join(', ')}.`, node.location);

        const accessories = [ 'miniatura', 'boton' ].filter(key => block.blocks[key]);
        if (accessories.length > 1 || (accessories.length === 1 && kinds[0] !== 'texto')) this.fail(`'miniatura' o 'boton' acompañan a un 'texto', y solo uno de los dos.`, node.location);
        if (block.blocks['separacion'] && kinds[0] !== 'separador') this.fail(`'separacion' solo va en un 'separador'.`, node.location);

        const menu = block.blocks['menu'];
        if (menu && !isIdentificatorNode(menu)) this.fail(`'menu' recibe un menú declarado: nuevo menu Categoria { ... } y luego '{ menu Categoria }'.`, menu.location);

        for (const key of [ 'boton', 'botones' ]) {
            const value = block.blocks[key];
            if (!value) continue;

            listItems<DisChordNodeType, DisChordNode>(value).filter(button => button.type === TokenType.BDO).forEach(button => this.validator.validate(button as DisChordODBNode, ButtonSchema));
        }
    }
}
