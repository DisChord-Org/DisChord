import { SubGenerator } from "../../../../chord/Generator/SubGenerator";
import { ListNode, TokenType, TokenTypeUnion } from "../../../../chord/model/types";
import { ContainerDeclarationNode, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordODBNode, DisChordTokenType } from "../../../types";
import { SeparatorSpacings } from "../../../tables/schemas";
import { EmbedColors } from "../../../tables/mappings";
import ActionRowVisitor from "./ActionRowVisitor";
import { listItems } from "../../../../chord/ast.guards";
import { literalStringValue } from "../../../../chord/BDOSchema";

/** Generates a container of the components v2: `new Container()` with a builder per block. */
export default class ContainerVisitor extends SubGenerator<DisChordNodeType, DisChordNode> {
    public static triggerToken: TokenTypeUnion<DisChordTokenType> | undefined = DisChordTokenType.CREAR_CONTENEDOR;

    visit (node: ContainerDeclarationNode): string {
        return this.build(node.body);
    }

    /** One value of `enviar mensaje { contenedor ... }`: written in place, or the name of a declared one. */
    value (node: DisChordASTNode): string {
        return node.type === TokenType.BDO ? this.build(node as DisChordODBNode) : this.parent.visit(node);
    }

    private build (container: DisChordODBNode): string {
        const { color, spoiler, bloques } = container.blocks;
        const blocks = (bloques as unknown as ListNode<DisChordNodeType, DisChordNode>).body;

        return [
            'new Container()',
            color ? `.setColor(${this.color(color)})` : '',
            spoiler ? `.setSpoiler(${this.parent.visit(spoiler)})` : '',
            `.setComponents(${blocks.map(block => this.block(block as DisChordODBNode)).join(', ')})`
        ].join('');
    }

    private color (node: DisChordASTNode): string {
        const code = this.parent.visit(node);
        const named = EmbedColors[code.slice(1, -1)];

        return named ? `"${named}"` : code;
    }

    private block ({ blocks }: DisChordODBNode): string {
        if (blocks['botones']) return this.parent.get(ActionRowVisitor).visit(blocks['botones']);

        if (blocks['menu']) return `new ActionRow().setComponents([ ${this.parent.visit(blocks['menu'])} ])`;

        if (blocks['separador']) {
            const spacing = blocks['separacion'] ? `.setSpacing(${SeparatorSpacings[literalStringValue<DisChordNodeType, DisChordNode>(blocks['separacion'])!]})` : '';

            return `new Separator().setDivider(${this.parent.visit(blocks['separador'])})${spacing}`;
        }

        if (blocks['galeria']) {
            return `new MediaGallery().setItems(${this.parent.visit(blocks['galeria'])}.map(url => new MediaGalleryItem().setMedia(url)))`;
        }

        const text = blocks['texto'];
        const displays = listItems<DisChordNodeType, DisChordNode>(text).map(item => `new TextDisplay().setContent(String(${this.parent.visit(item)}))`).join(', ');

        const accessory = blocks['miniatura']
            ? `new Thumbnail().setMedia(${this.parent.visit(blocks['miniatura'])})`
            : blocks['boton'] ? this.parent.get(ActionRowVisitor).resolveButtonExpression(blocks['boton']) : undefined;

        return accessory === undefined ? displays : `new Section().setComponents(${displays}).setAccessory(${accessory})`;
    }

}
