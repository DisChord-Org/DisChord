import { ActionArgument, ActionArgumentSpec, ActionNode, ActionProperty, ChannelProperty, DisChordNode, DisChordNodeType, DisChordTokenType, OverwriteProperty } from "../../../types";
import { SubGenerator } from "../../../../chord/Generator/SubGenerator";
import { VisitorHelpers } from "../VisitorHelpers";
import { fieldKeys, JSFallback } from "../../../../chord/BDOSchema";
import { ListNode, LiteralNode, ODBNode, TokenTypeUnion } from "../../../../chord/model/types";
import { ChannelPermissions } from "../../../tables/mappings/channelPermissions";
import { DiscordActions } from "../../../tables/actions";
import { DisChordMetadata } from "../../../DisChordMetadata";

/**
 * Generator class for every Discord action block (`crear canal`, `listar canales`, `banear miembro`...):
 * each becomes an `await` of the helper its row of `DiscordActions` names, from the shared runtime
 * module of its family, which holds the barriers. The arguments are the ones the row lists, in its
 * order. Nothing here decides what is allowed: it only passes on what the block says.
 */
export default class ActionVisitor extends SubGenerator<DisChordNodeType, DisChordNode> {
    /**
     * The node type string that triggers the activation of this specific sub-generator.
     * @public
     * @static
     */
    public static triggerToken: TokenTypeUnion<DisChordTokenType> | undefined = DisChordTokenType.ACCION;

    /**
     * @param node The ActionNode representing the action to generate code for.
     * @returns The generated `await` expression.
     */
    visit (node: ActionNode): string {
        const spec = DiscordActions.of(node.action);
        const properties = VisitorHelpers.resolverFor(this.parent).resolve(node.object, spec.schema);
        const ctx = node.loose ? `contextFor(${JSON.stringify(spec.setsOff ?? [])})` : 'ctx';
        const args = [ ctx, ...this.render(spec.args, node, properties) ];

        return `await ${spec.helper}(${args.join(', ')})`;
    }

    /**
     * The arguments of the call, as JavaScript, in the order of `args`.
     * @private
     */
    private render (args: readonly ActionArgumentSpec[], node: ActionNode, properties: Record<string, string>): string[] {
        return args.flatMap(arg => {
            if (arg === ActionArgument.Server) return [ this.server(node, properties) ];
            if (arg === ActionArgument.ContextServer) return [ `${this.contextServer(node)}` ];
            if (arg === ActionArgument.Body) return [ this.body(node, properties) ];
            if (arg === ActionArgument.Overwrites) return [ this.overwrites(node) ];
            if ('property' in arg) return [ `${properties[arg.property]}` ];

            return node.object.blocks[arg.whenGiven] ? this.render(arg.then, node, properties) : [];
        });
    }

    /**
     * The entries of `permisos` as Discord writes an overwrite (`type` 0 is a role, 1 a member). The
     * names are literals, so their bits are added up here; `id` is what the block gives, which the
     * runtime resolves. A list that is not written as one has already been rejected.
     * @private
     */
    private overwrites (node: ActionNode): string {
        const list = node.object.blocks[ChannelProperty.Permisos] as unknown as ListNode<DisChordNodeType, DisChordNode>;

        const entries = (list.body as ODBNode<DisChordNodeType, DisChordNode>[]).map(({ blocks }) => {
            const role = blocks[OverwriteProperty.Rol];
            const bits = (key: string) => this.permissionBits(blocks[key] as DisChordNode | undefined);

            return `{ type: ${role ? 0 : 1}, id: ${this.parent.visit(role ?? blocks[OverwriteProperty.Miembro]!)}, ` +
                `allow: "${bits(OverwriteProperty.Permitir)}", deny: "${bits(OverwriteProperty.Denegar)}" }`;
        });

        return `[ ${entries.join(', ')} ]`;
    }

    /**
     * @private
     */
    private permissionBits (list: DisChordNode | undefined): bigint {
        const names = list ? (list as unknown as ListNode<DisChordNodeType, DisChordNode>).body : [];

        return names.reduce((bits, name) => bits | (BigInt(1) << BigInt(ChannelPermissions[String((name as LiteralNode<DisChordNodeType>).value)]!)), BigInt(0));
    }

    /**
     * The server to act on: the one the block names, or the context's own.
     * @private
     */
    private server (node: ActionNode, properties: Record<string, string>): string {
        return `${node.object.blocks[ActionProperty.Servidor] ? properties[ActionProperty.Servidor] : this.contextServer(node)!}`;
    }

    /**
     * The expression the enclosing command or event reads its server from, as the analyzer left it.
     * @private
     */
    private contextServer (node: ActionNode): string | undefined {
        if (node.loose) return 'contextFor().servidor';

        return this.parent.context.symbolTable.getMetadata(DisChordMetadata.ContextServer);
    }

    /**
     * The API body (for a read, its filters): the fields of the schema that go in it, and only the
     * ones the block declared.
     * @private
     */
    private body (node: ActionNode, properties: Record<string, string>): string {
        const entries = DiscordActions.bodyFields(DiscordActions.of(node.action).schema)
            .map(field => ({ output: field.output!, value: properties[fieldKeys(field.key)[0]] }))
            .filter(({ value }) => value !== undefined && value !== JSFallback.Undefined)
            .map(({ output, value }) => `${output}: ${value}`);

        return `{ ${entries.join(', ')} }`;
    }
}
