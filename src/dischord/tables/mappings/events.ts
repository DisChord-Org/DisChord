import { dictionary } from "./dictionary";
import { GuildIntents, IntentRequirement, MessageContentIntents, MessageIntents } from "./discord";

/**
 * A parameter of an event handler: a name; several names taken from the array Seyfert passes as
 * that argument (`messageUpdate` gives `[new, old]`), which the handler destructures; or names taken
 * from the fields of the object it passes (`guildBanAdd` gives `{ guildId, user }`): each field with
 * the name it has in the handler.
 */
export type EventParam = string | { readonly destructure: readonly string[] } | { readonly fields: Readonly<Record<string, string>> };

/**
 * @interface EventType
 * @property {string} name - The internal or low-level Discord event name.
 * @property {EventParam[]} params - The parameters of the event handler callback, in the order Seyfert passes its arguments.
 * @property {string} [guard] - A condition under which the handler returns before running the program: the events it is no use to
 * (`servidor.unavailable`), or the ones the bot sets off itself (`mensaje.author.id === cliente.botId`, so a `mensajeCreado` that
 * sends a message does not answer its own messages forever). It is written over the names of `params`.
 * @property {Record<string, string>} [derived] - Names the handler declares from its parameters, each with the expression it is initialized with (`servidorId` of `servidor.id`).
 * @property {IntentRequirement} [intents] - The Gateway Intents `encender bot` has to ask for so Discord sends the event: at least one
 * of `anyOf` (`mensajeCreado` comes with `MensajesDelServidor` or with `MensajesDirectos`), and with `content`, also `ContenidoDelMensaje`
 * for the text of the message not to arrive empty. An event without it needs none (`encendido`, `interaccion`).
 */
export interface EventType {
    name: string;
    params: EventParam[];
    guard?: string;
    derived?: Record<string, string>;
    intents?: IntentRequirement;
}

/**
 * @param {EventType} event - An entry of `eventsMap`.
 * @returns {string[]} The names its handler finds in scope: its parameters, the destructured ones in place, and the ones it derives from them.
 */
export function eventParamNames (event: EventType): string[] {
    return [ ...event.params.flatMap(param => {
        if (typeof param === 'string') return [ param ];

        return 'destructure' in param ? [ ...param.destructure ] : Object.values(param.fields);
    }), ...Object.keys(event.derived ?? {}) ];
}

/**
 * @param {EventType} event - An entry of `eventsMap`.
 * @returns {string} The parameter list of its handler as written in the generated code (`[mensaje, mensajeAnterior], cliente`).
 */
export function eventParamSignature (event: EventType): string {
    return event.params.map(param => {
        if (typeof param === 'string') return param;

        return 'destructure' in param
            ? `[${param.destructure.join(', ')}]`
            : `{ ${Object.entries(param.fields).map(([ field, name ]) => field === name ? field : `${field}: ${name}`).join(', ')} }`;
    }).join(', ');
}

/** The `{ user, guildId }` object Seyfert passes to the ban and member-removal events. */
const guildUserFields: EventParam = { fields: { user: 'usuario', guildId: 'servidorId' } };

/**
 * The events, by the Spanish name they are written with. Kept with its keys as literals so `EventName` can be
 * derived from it; `eventsMap` is the lookup table over it.
 */
const events = {
    'encendido': {
        'name': 'ready',
        'params': [ 'usuario', 'cliente' ]
    },
    'mensajeCreado': {
        'name': 'messageCreate',
        'params': [ 'mensaje', 'cliente' ],
        'guard': 'mensaje.author.id === cliente.botId',
        'intents': MessageContentIntents
    },
    'mensajeBorrado': {
        'name': 'messageDelete',
        'params': [ 'mensaje', 'cliente' ],
        'intents': MessageIntents
    },
    'mensajeEditado': {
        'name': 'messageUpdate',
        'params': [ { destructure: [ 'mensaje', 'mensajeAnterior' ] }, 'cliente' ],
        'intents': MessageContentIntents
    },
    'canalCreado': {
        'name': 'channelCreate',
        'params': [ 'canal', 'cliente' ],
        'intents': GuildIntents
    },
    'canalBorrado': {
        'name': 'channelDelete',
        'params': [ 'canal', 'cliente' ],
        'intents': GuildIntents
    },
    'canalEditado': {
        'name': 'channelUpdate',
        'params': [ { destructure: [ 'canal', 'canalAnterior' ] }, 'cliente' ],
        'intents': GuildIntents
    },
    'usuarioBaneado': {
        'name': 'guildBanAdd',
        'params': [ guildUserFields, 'cliente' ],
        'intents': { anyOf: [ 'ModeracionDelServidor' ] }
    },
    'usuarioDesbaneado': {
        'name': 'guildBanRemove',
        'params': [ guildUserFields, 'cliente' ],
        'intents': { anyOf: [ 'ModeracionDelServidor' ] }
    },
    'invitado': {
        'name': 'guildCreate',
        'params': [ 'servidor', 'cliente' ],
        'intents': GuildIntents
    },
    'expulsado': {
        'name': 'guildDelete',
        'params': [ 'servidor', 'cliente' ],
        'guard': 'servidor.unavailable',
        'derived': { 'servidorId': 'servidor.id' },
        'intents': GuildIntents
    },
    'entradaMiembro': {
        'name': 'guildMemberAdd',
        'params': [ 'miembro', 'cliente' ],
        'intents': { anyOf: [ 'MiembrosDelServidor' ] }
    },
    'idaMiembro': {
        'name': 'guildMemberRemove',
        'params': [ guildUserFields, 'cliente' ],
        'intents': { anyOf: [ 'MiembrosDelServidor' ] }
    },
    'rolCreado': {
        'name': 'guildRoleCreate',
        'params': [ 'rol', 'cliente' ],
        'intents': GuildIntents
    },
    'rolBorrado': {
        'name': 'guildRoleDelete',
        'params': [ 'rol', 'cliente' ],
        'intents': GuildIntents
    },
    'rolEditado': {
        'name': 'guildRoleUpdate',
        'params': [ { destructure: [ 'rol', 'rolAnterior' ] }, 'cliente' ],
        'intents': GuildIntents
    },
    'limitado': {
        'name': 'rateLimited',
        'params': [ 'ratelimit', 'cliente' ]
    },
    'interaccion': {
        'name': 'interactionCreate',
        'params': [ 'interaccion', 'cliente' ]
    }
} satisfies Record<string, EventType>;

/** The name an event is written with: one of the keys of the table `eventsMap` is made from. */
export type EventName = keyof typeof events;

/**
 * Map translating DisChord Spanish event identifiers to their corresponding internal Discord event structures.
 *
 * @type {Readonly<Record<string, EventType>>}
 */
export const eventsMap: Readonly<Record<string, EventType>> = dictionary(events);

/**
 * The events that were renamed, by their old name, so that using one says what it is called now.
 *
 * @type {Readonly<Record<string, string>>}
 */
export const RenamedEvents: Readonly<Record<string, string>> = dictionary({
    "ban": "usuarioBaneado",
    "unban": "usuarioDesbaneado"
} as const);

/**
 * Where an event's parameter holds the id of the server the event happened in, by parameter name.
 * The first parameter of an event found here gives the server a channel action defaults to; an
 * event with none (`encendido`, `limitado`) has no server to default to.
 *
 * @type {Readonly<Record<string, string>>}
 */
export const EventGuildSources: Readonly<Record<string, string>> = dictionary({
    "mensaje": "mensaje.guildId",
    "canal": "canal.guildId",
    "miembro": "miembro.guildId",
    "rol": "rol.guildId",
    "servidor": "servidor.id",
    "servidorId": "servidorId",
    "interaccion": "interaccion.guildId"
} as const);

/**
 * The server the event of that name carries, as the expression its handler reads it from: the one of
 * the first parameter that has a source (`EventGuildSources`).
 * @param {string} eventName - The name of an event, as written.
 * @returns {string | undefined} The expression, or `undefined` if the event carries no server.
 */
export function eventGuildSource (eventName: string): string | undefined {
    const event = eventsMap[eventName];
    const source = (event ? eventParamNames(event) : []).find(param => EventGuildSources[param] !== undefined);

    return source === undefined ? undefined : EventGuildSources[source];
}
