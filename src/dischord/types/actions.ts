import { DisChordTokenType } from "./nodes";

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
    BanearMiembro: 'banear miembro',
    DesbanearUsuario: 'desbanear usuario',
    ExpulsarMiembro: 'expulsar miembro'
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
    Moderacion: 'moderacion'
} as const;

/** The family an action belongs to. */
export type ActionFamily = typeof ActionFamily[keyof typeof ActionFamily];

/**
 * The properties of a moderation block that are read by name outside the schemas: the user it is
 * about, the audit log reason, the server, and the seconds of messages `banear` deletes.
 * @type {const}
 */
export const ModerationProperty = {
    Usuario: 'usuario',
    Razon: 'razon',
    Servidor: 'servidor',
    BorrarMensajes: 'borrarMensajes'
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
    Servidor: 'servidor',
    Razon: 'razon'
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
