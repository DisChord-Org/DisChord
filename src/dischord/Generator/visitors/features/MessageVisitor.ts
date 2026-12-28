import ContainerVisitor from "../components/ContainerVisitor";
import { DisChordASTNode, ChannelProperty, DisChordNode, DisChordNodeType, DisChordTokenType, MessageNode } from "../../../types";
import { SubGenerator } from "../../../../chord/Generator/SubGenerator";
import { VisitorHelpers } from "../VisitorHelpers";
import { TokenTypeUnion } from "../../../../chord/model/types";
import ActionRowVisitor from "../components/ActionRowVisitor";
import EmbedVisitor from "../components/EmbedVisitor";
import { MessageSchema } from "../../../tables/schemas";
import { JSFallback } from "../../../../chord/BDOSchema";
import { createMessageHelperName } from "../../../corelib";
import { listItems } from "../../../../chord/ast.guards";

/**
 * Generator class responsible for generating code related to message creation and interactions in DisChord.
 */
export default class MessageVisitor extends SubGenerator<DisChordNodeType, DisChordNode> {
    /**
     * The node type string that triggers the activation of this specific sub-generator.
     * @public
     * @static
     */
    public static triggerToken: TokenTypeUnion<DisChordTokenType> | undefined = DisChordTokenType.CREAR_MENSAJE;

    /** The builders of the `contenedor` of a message: one, or a list of them. */
    private containers (value: DisChordASTNode): string {
        return listItems<DisChordNodeType, DisChordNode>(value).map(item => this.parent.get(ContainerVisitor).value(item)).join(', ');
    }

    /**
     * Generates code for a MessageNode, which represents a Message in DisChord.
     * @param node The MessageNode representing the message to generate code for.
     * @returns The generated code for message body.
     */
    visit (node: MessageNode): string {
        const resolver = VisitorHelpers.resolverFor(this.parent);
        const properties = resolver.resolve(node.object, MessageSchema);

        const { boton, menu } = node.object.blocks;
        // a menu takes a row of its own, after the ones of the buttons
        const rows = [
            boton ? this.parent.get(ActionRowVisitor).visit(boton) : '',
            ...(menu ? listItems<DisChordNodeType, DisChordNode>(menu) : []).map(item => `new ActionRow().setComponents([ ${this.parent.visit(item)} ])`)
        ].filter(Boolean).join(', ');
        const buttons = rows ? `, components: [ ${rows} ] ` : '';
        const embeds = this.parent.get(EmbedVisitor).visitIfNodeExists(node.object);

        const container = node.object.blocks['contenedor'];
        const containers = container ? `, components: [ ${this.containers(container)} ]` : '';

        // 64 is a reply only its author sees, and 32768 a message of the components v2
        const flags = [
            node.object.blocks['privado'] ? `(${properties['privado']} ? 64 : 0)` : '',
            container ? '32768' : ''
        ].filter(Boolean).join(' | ');

        const componentsData = [ buttons, embeds, containers, flags ? `, flags: ${flags}` : '' ].join('');
        // no message is sent as the reply of an interaction yet: the helper takes `null` where it would take one
        const interactionContext: string = 'null';

        const user = properties['usuario'] === JSFallback.Undefined ? '' : `, ${properties['usuario']}`;

        return `await ${createMessageHelperName}(${properties[ChannelProperty.Canal]}, { content: ${properties['contenido']} ${componentsData} }, ${interactionContext}, ${node.loose ? 'contextFor()' : 'ctx'}${user})`;
    }
}