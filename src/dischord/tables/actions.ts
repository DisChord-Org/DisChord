import { BDOSchema, fieldKeys } from "../../chord/BDOSchema";
import { ArrayDataType, DataType, PrimitiveDataType, TupleDataType, UnionDataType } from "../../chord/model/DataType";
import { LiteralNode, TokenType } from "../../chord/model/types";
import {
    ActionFamily, ActionNode, ActionVerb, BanDeleteMessageSeconds, ChannelProperty, DiscordAction, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType, ModerationProperty
} from "../types";
import {
    BanMemberSchema, CreateChannelSchema, DeleteChannelSchema, EditChannelSchema, GetChannelSchema, KickMemberSchema, ListChannelsSchema, UnbanUserSchema
} from "./schemas";

/**
 * The arguments of a generated call that are not a property of the block. `ctx` always goes
 * first and is not listed.
 *  - `Server`: the `servidor` of the block, or else the server of the context (`node.guild`).
 *  - `ContextServer`: the server of the context alone, which the runtime checks the target against.
 *  - `Body`: the API body, made of the fields of the schema that have an `output` and were declared.
 * @type {const}
 */
export const ActionArgument = {
    Server: 'server',
    ContextServer: 'contextServer',
    Body: 'body'
} as const;

/**
 * One argument of the call an action generates: one of `ActionArgument`, the resolved value of a
 * property of the block, or a group of arguments that is only passed when the block declares `whenGiven`.
 */
export type ActionArgumentSpec =
    | typeof ActionArgument[keyof typeof ActionArgument]
    | { readonly property: string }
    | { readonly whenGiven: string; readonly then: readonly ActionArgumentSpec[] };

/** What a check of an action can read besides the node: its schema and the types of its values. */
export interface ActionCheckScope {
    readonly schema: BDOSchema<DisChordNodeType, DisChordNode>;
    infer (node: DisChordASTNode): DataType | undefined;
}

/** A check proper to an action or to a family: the message of the error it finds, or `undefined`. */
export type ActionCheck = (node: ActionNode, scope: ActionCheckScope) => string | undefined;

/** What the actions of a family share. */
export interface ActionFamilySpec {
    /** Why writing in a loop is rejected, after "no puede usarse dentro de un bucle: ". */
    readonly loopPattern: string;
    /** Checks every action of the family runs, before its own ones. */
    readonly checks: readonly ActionCheck[];
}

/** A row of the table of actions. */
export interface ActionSpec {
    readonly family: ActionFamily;
    /** The schema its block is checked and resolved against, named like the action. */
    readonly schema: BDOSchema<DisChordNodeType, DisChordNode>;
    /** The helper of its family's shared runtime module that performs it. */
    readonly helper: string;
    /** The arguments of the call to `helper`, after `ctx`, in order. */
    readonly args: readonly ActionArgumentSpec[];
    /**
     * Whether it changes something on the server. Only these carry the barriers: no loop around
     * it, not in the event it would set off again, and a quota per server at run time.
     */
    readonly writes: boolean;
    /**
     * Whether it needs a server (the block's `servidor` or the context's), always or only when
     * the block declares `whenGiven`. Without one, an event that carries no server is an error.
     */
    readonly requiresServer: boolean | { readonly whenGiven: string };
    /** Checks proper to the action, run after the ones of its family. */
    readonly checks?: readonly ActionCheck[];
}

/**
 * The table of Discord actions: one row per `<verbo> <objeto>` block, the single source of truth
 * the parser (`DisChordParser.tryParseUnreservedAction`), the generator (`ActionVisitor`), the rules (`ValidateActionsRule`,
 * `RequiresActionHelpersRule`), the vocabulary and the runtime modules (helper names) read. A new
 * action is a key of `DiscordAction`, a row here, its schema and its runtime helper.
 */
export class DiscordActions {
    /** What the actions of each family share. */
    public static readonly families: Readonly<Record<ActionFamily, ActionFamilySpec>> = {
        [ActionFamily.Canal]: {
            loopPattern: 'crear, editar o borrar canales en serie es el patrón de un borrado o una creación masivos',
            checks: []
        },
        [ActionFamily.Moderacion]: {
            loopPattern: 'moderar en serie es el patrón de un baneo o una expulsión masivos',
            checks: [ DiscordActions.namesAUser ]
        }
    };

    /** Every action, in the order the vocabulary lists them. */
    public static readonly rows: Readonly<Record<DiscordAction, ActionSpec>> = {
        [DiscordAction.CrearCanal]: {
            family: ActionFamily.Canal,
            schema: CreateChannelSchema,
            helper: 'createChannel',
            args: [ ActionArgument.Server, ActionArgument.Body ],
            writes: true,
            requiresServer: true
        },
        [DiscordAction.EditarCanal]: {
            family: ActionFamily.Canal,
            schema: EditChannelSchema,
            helper: 'editChannel',
            args: [ { property: ChannelProperty.Canal }, ActionArgument.Body, { property: ChannelProperty.Razon }, ActionArgument.ContextServer ],
            writes: true,
            requiresServer: false,
            checks: [ DiscordActions.changesSomething ]
        },
        [DiscordAction.BorrarCanal]: {
            family: ActionFamily.Canal,
            schema: DeleteChannelSchema,
            helper: 'deleteChannel',
            args: [ { property: ChannelProperty.Canal }, { property: ChannelProperty.Razon }, ActionArgument.ContextServer ],
            writes: true,
            requiresServer: false
        },
        [DiscordAction.ObtenerCanal]: {
            family: ActionFamily.Canal,
            schema: GetChannelSchema,
            helper: 'getChannel',
            // by name it also passes the name and the filters that narrow it; by id, nothing more
            args: [ { property: ChannelProperty.Id }, ActionArgument.Server, { whenGiven: ChannelProperty.Nombre, then: [ { property: ChannelProperty.Nombre }, ActionArgument.Body ] } ],
            writes: false,
            requiresServer: { whenGiven: ChannelProperty.Nombre },
            checks: [ DiscordActions.namesOneChannel ]
        },
        [DiscordAction.ListarCanales]: {
            family: ActionFamily.Canal,
            schema: ListChannelsSchema,
            helper: 'listChannels',
            args: [ ActionArgument.Server, ActionArgument.Body ],
            writes: false,
            requiresServer: true
        },
        [DiscordAction.BanearMiembro]: {
            family: ActionFamily.Moderacion,
            schema: BanMemberSchema,
            helper: 'banMember',
            args: [ { property: ModerationProperty.Usuario }, ActionArgument.Server, { property: ModerationProperty.Razon }, { property: ModerationProperty.BorrarMensajes } ],
            writes: true,
            requiresServer: true,
            checks: [ DiscordActions.deleteSecondsInRange ]
        },
        [DiscordAction.DesbanearUsuario]: {
            family: ActionFamily.Moderacion,
            schema: UnbanUserSchema,
            helper: 'unbanMember',
            args: [ { property: ModerationProperty.Usuario }, ActionArgument.Server, { property: ModerationProperty.Razon } ],
            writes: true,
            requiresServer: true
        },
        [DiscordAction.ExpulsarMiembro]: {
            family: ActionFamily.Moderacion,
            schema: KickMemberSchema,
            helper: 'kickMember',
            args: [ { property: ModerationProperty.Usuario }, ActionArgument.Server, { property: ModerationProperty.Razon } ],
            writes: true,
            requiresServer: true
        }
    };

    /**
     * @returns The verb of an action (`crear` for `crear canal`), the word its runtime policy is keyed by.
     */
    public static verbOf<A extends DiscordAction> (action: A): ActionVerb<A> {
        return action.slice(0, action.indexOf(' ')) as ActionVerb<A>;
    }

    /**
     * @returns The word that follows the verb (`canal` for `crear canal`).
     */
    public static objectOf (action: DiscordAction): string {
        return action.slice(action.indexOf(' ') + 1);
    }

    /**
     * @returns The action written `<verb> <object>`, or `undefined` when there is none.
     */
    public static find (verb: string, object: string): DiscordAction | undefined {
        const action = `${verb} ${object}`;

        return Object.prototype.hasOwnProperty.call(DiscordActions.rows, action) ? action as DiscordAction : undefined;
    }

    /**
     * @returns Whether `node` is an action of `family` (the result of a channel action is a channel).
     */
    public static isOfFamily (node: DisChordASTNode, family: ActionFamily): node is ActionNode {
        return node.type === DisChordTokenType.ACCION && DiscordActions.rows[(node as ActionNode).action].family === family;
    }

    /**
     * The fields of a schema that go in the API body (or, for a read, the filters): the ones with an `output`.
     * @param schema - The schema of an action.
     */
    public static bodyFields (schema: BDOSchema<DisChordNodeType, DisChordNode>): BDOSchema<DisChordNodeType, DisChordNode>['fields'] {
        return schema.fields.filter(field => field.output !== undefined);
    }

    /**
     * Every name the fields of the body can be written with.
     * @private
     */
    private static bodyKeys (schema: BDOSchema<DisChordNodeType, DisChordNode>): string[] {
        return DiscordActions.bodyFields(schema).flatMap(field => fieldKeys(field.key));
    }

    /**
     * `editar canal` with only its target and a reason sends an empty body.
     * @private
     */
    private static changesSomething (node: ActionNode, { schema }: ActionCheckScope): string | undefined {
        const changes = DiscordActions.bodyKeys(schema);

        if (!changes.some(key => node.object.blocks[key])) return `'${node.action}' necesita al menos una propiedad que cambiar: ${changes.join(' / ')}.`;

        return undefined;
    }

    /**
     * `obtener canal` reads one channel: by `id` or by `nombre`, never both nor neither. `tipo` and
     * `categoria` only narrow a search by name, so with an `id` they mean nothing.
     * @private
     */
    private static namesOneChannel (node: ActionNode, { schema }: ActionCheckScope): string | undefined {
        const blocks = node.object.blocks;
        const byId = blocks[ChannelProperty.Id] !== undefined;
        const byName = blocks[ChannelProperty.Nombre] !== undefined;

        if (!byId && !byName) return `En '${node.action}' se esperaba '${ChannelProperty.Id}' o '${ChannelProperty.Nombre}'.`;

        if (byId && byName) return `En '${node.action}' no se pueden dar '${ChannelProperty.Id}' y '${ChannelProperty.Nombre}' a la vez.`;

        const narrowing = DiscordActions.bodyKeys(schema).find(key => blocks[key] !== undefined);

        if (!byName && narrowing !== undefined) return `En '${node.action}', '${narrowing}' solo se usa junto a '${ChannelProperty.Nombre}'.`;

        return undefined;
    }

    /**
     * `usuario` is a user, an id or a promise of one; what is known not to be any of them is an error.
     * @private
     */
    private static namesAUser (node: ActionNode, scope: ActionCheckScope): string | undefined {
        const value = node.object.blocks[ModerationProperty.Usuario];
        const type = value && scope.infer(value);

        if (type && DiscordActions.cannotNameAUser(type)) {
            return `En '${node.action}', '${ModerationProperty.Usuario}' debe ser un usuario, un texto con su identificador o una promesa de uno, no ${type.format()}.`;
        }

        return undefined;
    }

    private static cannotNameAUser (type: unknown): boolean {
        if (type instanceof UnionDataType) return type.members.every(member => DiscordActions.cannotNameAUser(member));
        if (type instanceof ArrayDataType || type instanceof TupleDataType) return true;

        return type instanceof PrimitiveDataType && type.name !== PrimitiveDataType.Texto.name;
    }

    /**
     * `borrarMensajes`, when it is a literal, is a whole number of seconds Discord accepts. The
     * runtime checks it again, since it may come from a variable.
     * @private
     */
    private static deleteSecondsInRange (node: ActionNode): string | undefined {
        const value = node.object.blocks[ModerationProperty.BorrarMensajes];
        if (value?.type !== TokenType.LITERAL) return undefined;

        const seconds = (value as LiteralNode<DisChordNodeType>).value;
        const valid = typeof seconds === 'number' && Number.isInteger(seconds) && seconds >= BanDeleteMessageSeconds.Min && seconds <= BanDeleteMessageSeconds.Max;

        if (!valid) return `En '${node.action}', '${ModerationProperty.BorrarMensajes}' son los segundos de mensajes a borrar: un número entero de ${BanDeleteMessageSeconds.Min} a ${BanDeleteMessageSeconds.Max}.`;

        return undefined;
    }
}
