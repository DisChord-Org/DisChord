import type { BDOSchema } from "../../chord/BDOSchema";
import type { DataType } from "../../chord/model/DataType";
import type { EventName } from "../tables/mappings";
import { ActionNode, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType } from "./nodes";

/**
 * Every Discord action block, by what it is called: verb and object together (`crear canal`,
 * `listar canales`, `banear miembro`). The one place the names are written: they are the keys of
 * the table of actions (`DiscordActions`), the name of each block's schema and what the messages
 * of the rules call the block. None of the words is reserved; the block is told apart by its
 * shape, `<verbo> <objeto> {`.
 * @type {const}
 */
export const DiscordAction = {
    CrearCanal: 'crear canal',
    EditarCanal: 'editar canal',
    BorrarCanal: 'borrar canal',
    ObtenerCanal: 'obtener canal',
    ListarCanales: 'listar canales',
    LeerMensajes: 'leer mensajes',
    BanearMiembro: 'banear miembro',
    DesbanearUsuario: 'desbanear usuario',
    ExpulsarMiembro: 'expulsar miembro',
    DarRol: 'dar rol',
    QuitarRol: 'quitar rol',
    BorrarRol: 'borrar rol',
    CrearInvitacion: 'crear invitacion',
    ListarInvitaciones: 'listar invitaciones',
    BorrarInvitacion: 'borrar invitacion'
} as const;

/** The action an `ActionNode` performs. */
export type DiscordAction = typeof DiscordAction[keyof typeof DiscordAction];

/** The verb of an action (`crear` for `crear canal`): what the runtime modules key their policy by. */
export type ActionVerb<A extends DiscordAction = DiscordAction> = A extends `${infer Verb} ${string}` ? Verb : never;

/**
 * The families of actions: each one is performed by the helpers of its own shared runtime module
 * (`channels`, `moderation`) and shares its barriers and checks.
 * @type {const}
 */
export const ActionFamily = {
    Canal: 'canal',
    Moderacion: 'moderacion',
    Invitacion: 'invitacion'
} as const;

/** The family an action belongs to. */
export type ActionFamily = typeof ActionFamily[keyof typeof ActionFamily];

/**
 * The properties every family of actions writes alike, so the code common to all of them reads them
 * by these names: the server to act on (`servidor`, or else the context's) and the audit log reason.
 * The properties of each family (`ChannelProperty`, `ModerationProperty`) reuse them.
 * @type {const}
 */
export const ActionProperty = {
    Servidor: 'servidor',
    Razon: 'razon'
} as const;

/**
 * What an action gives back, when it gives something: what the file can then read Spanish
 * properties from (`c.nombre`), and so which runtime extensions it needs.
 * @type {const}
 */
export const ActionResult = {
    Canal: 'canal',
    Canales: 'canales'
} as const;

/** What an action gives back (see `ActionResult`). */
export type ActionResult = typeof ActionResult[keyof typeof ActionResult];

/**
 * The properties of a moderation block that are read by name outside the schemas: the user it is
 * about, the audit log reason, the server, and the seconds of messages `banear` deletes.
 * @type {const}
 */
export const ModerationProperty = {
    Usuario: 'usuario',
    Razon: ActionProperty.Razon,
    Servidor: ActionProperty.Servidor,
    BorrarMensajes: 'borrarMensajes',
    Rol: 'rol'
} as const;

/**
 * The properties of an invitation block that are read by name outside the schemas: the code of the
 * invitation to delete, the seconds it lasts and how many times it can be used.
 * @type {const}
 */
export const InvitationProperty = {
    Codigo: 'codigo',
    Duracion: 'duracion',
    UsosMaximos: 'usosMaximos',
    Unica: 'unica'
} as const;

/** The limits Discord accepts for an invitation: up to 7 days and 100 uses; 0 means no limit. */
export const InvitationLimits = {
    duracion: { Min: 0, Max: 604800 },
    usosMaximos: { Min: 0, Max: 100 }
} as const;

/** The range of seconds of messages a ban can delete (0 to 7 days), as Discord accepts it. */
export const BanDeleteMessageSeconds = { Min: 0, Max: 604800 } as const;

/**
 * The properties naming a channel or a server, or qualifying an action on one, that are read by
 * name outside the schemas: the target channel (also the one a message is sent to), the id and the name of the
 * channel to obtain, the server to create in and the audit log reason. `Canal` is the same word as the object of a channel action.
 * @type {const}
 */
export const ChannelProperty = {
    Canal: DisChordTokenType.Canal,
    Id: 'id',
    Nombre: 'nombre',
    Permisos: 'permisos',
    Limite: 'limite',
    Servidor: ActionProperty.Servidor,
    Razon: ActionProperty.Razon
} as const;

/** How many messages `leer mensajes` reads: by default, and at most. */
export const ReadMessagesLimits = { Default: 100, Min: 1, Max: 1000 } as const;

/**
 * The properties of one entry of `permisos`: whose it is (`rol` or `miembro`) and what it gives or takes away.
 * @type {const}
 */
export const OverwriteProperty = {
    Rol: 'rol',
    Miembro: 'miembro',
    Permitir: 'permitir',
    Denegar: 'denegar'
} as const;

/**
 * The field of Discord's channel payload that holds a channel's parent category. Written once
 * because both the schemas (which fill it from `categoria`) and the runtime helper (which resolves
 * an object or a promise to its id) have to name it.
 * @type {const}
 */
export const ChannelPayload = {
    Parent: 'parent_id'
} as const;

/**
 * The arguments of a generated call that are not a property of the block. `ctx` always goes
 * first and is not listed.
 *  - `Server`: the `servidor` of the block, or else the server of the context (`DisChordMetadata.ContextServer`).
 *  - `ContextServer`: the server of the context alone, which the runtime checks the target against.
 *  - `Body`: the API body, made of the fields of the schema that have an `output` and were declared.
 *  - `Overwrites`: the entries of `permisos`, with the bits of their permissions already added up.
 * @type {const}
 */
export const ActionArgument = {
    Server: 'server',
    ContextServer: 'contextServer',
    Body: 'body',
    Overwrites: 'overwrites'
} as const;

/**
 * One argument of the call an action generates: one of `ActionArgument`, the resolved value of a
 * property of the block, or a group of arguments that is only passed when the block declares `whenGiven`.
 */
export type ActionArgumentSpec =
    | typeof ActionArgument[keyof typeof ActionArgument]
    | { readonly property: string }
    | { readonly whenGiven: string; readonly then: readonly ActionArgumentSpec[] };

/**
 * What a check of an action can read besides the node: every name the fields of the body of its
 * schema can be written with (the ones with an `output`; for a read, its filters) and the types of its values.
 */
export interface ActionCheckScope {
    readonly body: readonly string[];
    infer (node: DisChordASTNode): DataType | undefined;
}

/** A check proper to an action or to a family: the message of the error it finds, or `undefined`. */
export type ActionCheck = (node: ActionNode, scope: ActionCheckScope) => string | undefined;

/**
 * A Discord permission whoever runs a command needs, since the bot acts with its own permissions and
 * not theirs: its flag, as Seyfert checks it, and its name, as the error message shows it.
 */
export interface ActionPermission {
    readonly flag: string;
    readonly name: string;
}

/** What the actions of a family share, its runtime module included. */
export interface ActionFamilySpec {
    /** Why writing in a loop is rejected, after "no puede usarse dentro de un bucle: ". */
    readonly loopPattern: string;
    /** Length of the window the quota of its runtime module counts in, in minutes. */
    readonly quotaWindowMinutes: number;
    /**
     * The highest tier of the quota, which doubles for every order of magnitude of servers the bot is
     * in: ×1 under ten servers, ×2 from ten, ×4 from a hundred, ×8 from a thousand (tier 3). It stops
     * there, so no bot, however big, has an unbounded allowance; a bot with few servers is the
     * likeliest to be a throwaway one.
     */
    readonly quotaMaxTier: number;
    /**
     * The permission whoever runs a command needs for every action of the family that changes the
     * server. Without it, each such action names its own (`ActionSpec.permission`).
     */
    readonly permission?: ActionPermission;
    /** Checks every action of the family runs, before its own ones. */
    readonly checks: readonly ActionCheck[];
}

/** What every row of the table of actions has, whether it changes the server or not. */
interface ActionSpecBase {
    readonly family: ActionFamily;
    /** The schema its block is checked and resolved against, named like the action. */
    readonly schema: BDOSchema<DisChordNodeType, DisChordNode>;
    /** The helper of its family's shared runtime module that performs it. */
    readonly helper: string;
    /** The arguments of the call to `helper`, after `ctx`, in order. */
    readonly args: readonly ActionArgumentSpec[];
    /**
     * Whether it needs a server (the block's `servidor` or the context's), always or only when
     * the block declares `whenGiven`. Without one, an event that carries no server is an error.
     */
    readonly requiresServer: boolean | { readonly whenGiven: string };
    /** What it gives back; without it, nothing. */
    readonly result?: ActionResult;
    /** What it is called in the message of a runtime error: "No se pudo <esto>.". */
    readonly phrase: string;
    /**
     * The permission whoever runs a command needs for it, when its family does not name one for
     * all of its actions (`ActionFamilySpec.permission`).
     */
    readonly permission?: ActionPermission;
    /** Checks proper to the action, run after the ones of its family. */
    readonly checks?: readonly ActionCheck[];
}

/**
 * A row of the table of actions. The ones that change the server (`writes`) carry the barriers: no
 * loop around them, not in the event they would set off again, and a quota per server at run time:
 * how many of them a server allows inside one window, for a bot in fewer than ten servers. `setsOff`
 * names the events that report the effect of the action: used inside one of them, it would trigger
 * itself over and over, so the analyzer rejects it there (`crear canal` in `canalCreado`; `desbanear`
 * in `usuarioBaneado` bans again, and the other way round; `expulsar` in `entradaMiembro`).
 * Deliberately not configurable by whoever writes the bot: a barrier its author can lift is not one.
 */
export type ActionSpec =
    | ActionSpecBase & { readonly writes: true; readonly quota: number; readonly setsOff?: readonly EventName[] }
    | ActionSpecBase & { readonly writes: false; readonly quota?: undefined; readonly setsOff?: undefined };
