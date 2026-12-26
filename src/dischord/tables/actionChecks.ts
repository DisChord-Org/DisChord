import { ArrayDataType, PrimitiveDataType, TupleDataType, UnionDataType } from "../../chord/model/DataType";
import { ListNode, LiteralNode, ODBNode, TokenType } from "../../chord/model/types";
import { ActionCheckScope, ActionNode, BanDeleteMessageSeconds, ChannelProperty, DisChordASTNode, DisChordNode, DisChordNodeType, ModerationProperty, OverwriteProperty, InvitationLimits, InvitationProperty } from "../types";

/**
 * The checks proper to an action or to a family of the table of actions (`DiscordActions`), which its
 * rows and families list in `checks` and `ValidateActionsRule` runs: each one returns the message of
 * the error it finds, or `undefined`. Kept apart from the table so that it stays a table.
 */
export class ActionChecks {
    /**
     * `editar canal` with only its target and a reason sends an empty body.
     */
    public static changesSomething (node: ActionNode, { body }: ActionCheckScope): string | undefined {
        const changes = [ ...body, ChannelProperty.Permisos ];

        if (!changes.some(key => node.object.blocks[key])) return `'${node.action}' necesita al menos una propiedad que cambiar: ${changes.join(' / ')}.`;

        return undefined;
    }

    /**
     * Each entry of `permisos` is for one `rol` or one `miembro`, and gives or takes away something,
     * never the same permission both ways. The schema has already checked the names of the permissions.
     */
    public static validOverwrites (node: ActionNode, scope: ActionCheckScope): string | undefined {
        const list = node.object.blocks[ChannelProperty.Permisos] as DisChordNode | ListNode<DisChordNodeType, DisChordNode> | undefined;
        if (list?.type !== TokenType.LISTA) return undefined;

        const entries = (list as ListNode<DisChordNodeType, DisChordNode>).body as ODBNode<DisChordNodeType, DisChordNode>[];
        if (entries.length === 0) return `En '${node.action}', 'permisos' está vacía.`;

        for (const { blocks } of entries) {
            if (!blocks[OverwriteProperty.Rol] === !blocks[OverwriteProperty.Miembro]) return `Cada entrada de 'permisos' lleva 'rol' o 'miembro', uno de los dos.`;

            const target = blocks[OverwriteProperty.Rol] ?? blocks[OverwriteProperty.Miembro]!;
            const type = scope.infer(target as DisChordASTNode);

            if (type && ActionChecks.cannotBeAnId(type)) return `En 'permisos', 'rol' y 'miembro' son un texto con un identificador o su objeto, no ${type.format()}.`;

            const [ allowed, denied ] = [ OverwriteProperty.Permitir, OverwriteProperty.Denegar ].map(key => ActionChecks.literalList(blocks[key] as DisChordNode | ListNode<DisChordNodeType, DisChordNode> | undefined));

            if (allowed.length + denied.length === 0) return `Cada entrada de 'permisos' necesita algo en 'permitir' o en 'denegar'.`;

            const both = allowed.find(permission => denied.includes(permission));
            if (both !== undefined) return `'${both}' no puede estar en 'permitir' y en 'denegar' a la vez.`;
        }

        return undefined;
    }

    /**
     * @private
     */
    private static literalList (node: DisChordNode | ListNode<DisChordNodeType, DisChordNode> | undefined): string[] {
        if (node?.type !== TokenType.LISTA) return [];

        return (node as ListNode<DisChordNodeType, DisChordNode>).body.map(item => String((item as LiteralNode<DisChordNodeType>).value));
    }

    /**
     * `obtener canal` reads one channel: by `id` or by `nombre`, never both nor neither. `tipo` and
     * `categoria` only narrow a search by name, so with an `id` they mean nothing.
     */
    public static namesOneChannel (node: ActionNode, { body }: ActionCheckScope): string | undefined {
        const blocks = node.object.blocks;
        const byId = blocks[ChannelProperty.Id] !== undefined;
        const byName = blocks[ChannelProperty.Nombre] !== undefined;

        if (!byId && !byName) return `En '${node.action}' se esperaba '${ChannelProperty.Id}' o '${ChannelProperty.Nombre}'.`;

        if (byId && byName) return `En '${node.action}' no se pueden dar '${ChannelProperty.Id}' y '${ChannelProperty.Nombre}' a la vez.`;

        const narrowing = body.find(key => blocks[key] !== undefined);

        if (!byName && narrowing !== undefined) return `En '${node.action}', '${narrowing}' solo se usa junto a '${ChannelProperty.Nombre}'.`;

        return undefined;
    }

    /**
     * `usuario` is a user, an id or a promise of one; what is known not to be any of them is an error.
     */
    public static namesAUser (node: ActionNode, scope: ActionCheckScope): string | undefined {
        return ActionChecks.namesAnId(node, scope, ModerationProperty.Usuario);
    }

    /**
     * `rol` is a role, an id or a promise of one, checked like `usuario`.
     */
    public static namesARole (node: ActionNode, scope: ActionCheckScope): string | undefined {
        return ActionChecks.namesAnId(node, scope, ModerationProperty.Rol);
    }

    /**
     * What `usuario` and `rol` share: each is called in the message as its property is.
     * @private
     */
    private static namesAnId (node: ActionNode, scope: ActionCheckScope, property: typeof ModerationProperty.Usuario | typeof ModerationProperty.Rol): string | undefined {
        const value = node.object.blocks[property];
        const type = value && scope.infer(value);

        if (type && ActionChecks.cannotBeAnId(type)) {
            return `En '${node.action}', '${property}' debe ser un ${property}, un texto con su identificador o una promesa de uno, no ${type.format()}.`;
        }

        return undefined;
    }

    /**
     * `duracion` and `usosMaximos`, when they are literals, are within what Discord accepts. The runtime
     * checks them again, since they may come from a variable.
     */
    public static inviteLimitsInRange (node: ActionNode): string | undefined {
        for (const property of [ InvitationProperty.Duracion, InvitationProperty.UsosMaximos ] as const) {
            const value = node.object.blocks[property];
            if (value?.type !== TokenType.LITERAL) continue;

            const amount = (value as LiteralNode<DisChordNodeType>).value;
            const { Min, Max } = InvitationLimits[property];

            if (typeof amount === 'number' && !(Number.isInteger(amount) && amount >= Min && amount <= Max)) {
                return `En '${node.action}', '${property}' es un número entero de ${Min} a ${Max}.`;
            }
        }

        return undefined;
    }

    /**
     * `borrarMensajes`, when it is a literal, is a whole number of seconds Discord accepts. The
     * runtime checks it again, since it may come from a variable.
     */
    public static deleteSecondsInRange (node: ActionNode): string | undefined {
        const value = node.object.blocks[ModerationProperty.BorrarMensajes];
        if (value?.type !== TokenType.LITERAL) return undefined;

        const seconds = (value as LiteralNode<DisChordNodeType>).value;
        const valid = typeof seconds === 'number' && Number.isInteger(seconds) && seconds >= BanDeleteMessageSeconds.Min && seconds <= BanDeleteMessageSeconds.Max;

        if (!valid) return `En '${node.action}', '${ModerationProperty.BorrarMensajes}' son los segundos de mensajes a borrar: un número entero de ${BanDeleteMessageSeconds.Min} a ${BanDeleteMessageSeconds.Max}.`;

        return undefined;
    }

    /**
     * Whether a type is known not to be an id, an object that has one or a promise of either.
     * @private
     */
    private static cannotBeAnId (type: unknown): boolean {
        if (type instanceof UnionDataType) return type.members.every(member => ActionChecks.cannotBeAnId(member));
        if (type instanceof ArrayDataType || type instanceof TupleDataType) return true;

        return type instanceof PrimitiveDataType && type.name !== PrimitiveDataType.Texto.name;
    }
}
