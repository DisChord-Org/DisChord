import { dictionary } from "./dictionary";

/**
 * The Gateway Intents, by the Spanish name they are written with, each with the name of its flag in
 * Seyfert's `GatewayIntentBits` (Seyfert ORs `GatewayIntentBits[name]`, so a name it does not know is
 * dropped without a word). Kept with its keys as literals so `IntentName` can be derived from it;
 * `intentsMap` is the lookup table over it.
 */
const intents = {
    'ConfiguracionDelAutomoderador': 'AutoModerationConfiguration',
    'EjecucionDelAutomoderador': 'AutoModerationExecution',
    'EncuestasPorPrivado': 'DirectMessagePolls',
    'ReaccionesPorPrivado': 'DirectMessageReactions',
    'EscribiendoPorPrivado': 'DirectMessageTyping',
    'MensajesDirectos': 'DirectMessages',
    'ExpresionesDelServidor': 'GuildExpressions',
    'IntegracionesDelServidor': 'GuildIntegrations',
    'InvitacionesDelServidor': 'GuildInvites',
    'MiembrosDelServidor': 'GuildMembers',
    'EncuestasDelServidor': 'GuildMessagePolls',
    'ReaccionesEnServidor': 'GuildMessageReactions',
    'EscribiendoEnElServidor': 'GuildMessageTyping',
    'MensajesDelServidor': 'GuildMessages',
    'ModeracionDelServidor': 'GuildModeration',
    'EstadosDelServidor': 'GuildPresences',
    'EventosProgramadosDelServidor': 'GuildScheduledEvents',
    'EstadosDeVozDelServidor': 'GuildVoiceStates',
    'WebhooksDelServidor': 'GuildWebhooks',
    'Servidores': 'Guilds',
    'ContenidoDelMensaje': 'MessageContent'
} as const;

/** The name an intent is written with in `intenciones`: one of the keys of the table `intentsMap` is made from. */
export type IntentName = keyof typeof intents;

/** The lookup table over `intents`: the Seyfert flag of each intent, by its Spanish name. */
export const intentsMap: Readonly<Record<string, string>> = dictionary(intents);

/**
 * The privileged intents: besides being asked for in `intenciones`, each has to be switched on for
 * the bot in the Discord developer portal, or the connection is refused.
 *
 * @type {ReadonlySet<IntentName>}
 */
export const PrivilegedIntents: ReadonlySet<IntentName> = new Set<IntentName>([ 'MiembrosDelServidor', 'EstadosDelServidor', 'ContenidoDelMensaje' ]);

/**
 * What something of the bot (an event, the prefix commands) needs from `intenciones` to reach it:
 * at least one intent of `anyOf`, and with `content`, also `ContenidoDelMensaje`, without which the
 * text of a message arrives empty (unless it mentions the bot or is a direct message).
 */
export interface IntentRequirement {
    readonly anyOf: readonly IntentName[];
    readonly content?: true;
}

/**
 * What the events of the servers, their channels and their roles need: `Servidores`.
 * @type {IntentRequirement}
 */
export const GuildIntents: IntentRequirement = { anyOf: [ 'Servidores' ] };

/**
 * What a message reaches the bot with: `MensajesDelServidor` (in a server) or `MensajesDirectos` (by private).
 * @type {IntentRequirement}
 */
export const MessageIntents: IntentRequirement = { anyOf: [ 'MensajesDelServidor', 'MensajesDirectos' ] };

/**
 * What a message reaches the bot with, with its text: `MessageIntents` and `ContenidoDelMensaje`.
 * @type {IntentRequirement}
 */
export const MessageContentIntents: IntentRequirement = { ...MessageIntents, content: true };

/**
 * Map translating DisChord color aliases to standardized Discord Embed color identifiers.
 *
 * @type {Readonly<Record<string, string>>}
 */
export const EmbedColors: Readonly<Record<string, string>> = dictionary({
    'Aqua': 'Aqua',
    'Azul': 'Blue',
    'Desenfocado': 'Blurple',
    'AquaOscuro': 'DarkAqua',
    'AzulOscuro': 'DarkBlue',
    'Oscuro': 'DarkButNotBlack',
    'OroOscuro': 'DarkGold',
    'VerdeOscuro': 'DarkGreen',
    'GrisOscuro': 'DarkGrey',
    'AzulMarinoOscuro': 'DarkNavy',
    'NaranjaOscuro': 'DarkOrange',
    'MoradoOscuro': 'DarkPurple',
    'RojoOscuro': 'DarkRed',
    'RosaVividoOscuro': 'DarkVividPink',
    'GrisMuyOscuro': 'DarkerGrey',
    'Predeterminado': 'Default',
    'DiscordOscuro': 'DiscordDark',
    'DiscordClaro': 'DiscordLight',
    'Fucsia': 'Fuchsia',
    'Oro': 'Gold',
    'Verde': 'Green',
    'Gris': 'Grey',
    'GrisPurpura': 'Greyple',
    'GrisClaro': 'LightGrey',
    'RosaVividoLuminoso': 'LuminousVividPink',
    'AzulMarino': 'Navy',
    'CasiNegro': 'NotQuiteBlack',
    'Naranja': 'Orange',
    'Morado': 'Purple',
    'Aleatorio': 'Random',
    'Rojo': 'Red',
    'Blanco': 'White',
    'Amarillo': 'Yellow'
} as const);

/**
 * Map translating DisChord channel kinds to Discord's `ChannelType` numeric values (the ones a
 * guild channel can be created or edited as).
 *
 * @type {Readonly<Record<string, number>>}
 */
export const ChannelTypes: Readonly<Record<string, number>> = dictionary({
    "texto": 0,
    "voz": 2,
    "categoria": 4,
    "anuncios": 5,
    "escenario": 13,
    "foro": 15,
    "multimedia": 16
} as const);

/**
 * The directories, relative to the output's base one, where Seyfert's loader looks for each kind
 * of module. The compiler writes them into `seyfert.config.mjs` and makes sure they exist.
 *
 * @type {Readonly<{ commands: string, events: string, components: string }>}
 */
export const SeyfertLocations = {
    commands: 'comandos',
    events: 'eventos',
    components: 'componentes'
} as const;
