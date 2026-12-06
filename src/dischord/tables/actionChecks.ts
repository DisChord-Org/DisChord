import { ArrayDataType, PrimitiveDataType, TupleDataType, UnionDataType } from "../../chord/model/DataType";
import { LiteralNode, TokenType } from "../../chord/model/types";
import { ActionCheckScope, ActionNode, BanDeleteMessageSeconds, ChannelProperty, DisChordNodeType, ModerationProperty } from "../types";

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
        if (!body.some(key => node.object.blocks[key])) return `'${node.action}' necesita al menos una propiedad que cambiar: ${body.join(' / ')}.`;

        return undefined;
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
        const value = node.object.blocks[ModerationProperty.Usuario];
        const type = value && scope.infer(value);

        if (type && ActionChecks.cannotNameAUser(type)) {
            return `En '${node.action}', '${ModerationProperty.Usuario}' debe ser un usuario, un texto con su identificador o una promesa de uno, no ${type.format()}.`;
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
     * @private
     */
    private static cannotNameAUser (type: unknown): boolean {
        if (type instanceof UnionDataType) return type.members.every(member => ActionChecks.cannotNameAUser(member));
        if (type instanceof ArrayDataType || type instanceof TupleDataType) return true;

        return type instanceof PrimitiveDataType && type.name !== PrimitiveDataType.Texto.name;
    }
}
