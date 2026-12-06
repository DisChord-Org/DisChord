import { ActionVerb, DiscordAction } from "../types";
import { DiscordActions } from "../tables/actions";

/** The verbs of the channel actions, which the runtime module keys its policy by. */
type ChannelVerb = ActionVerb<Extract<DiscordAction, `${string} canal` | `${string} canales`>>;

/**
 * What each action is called in the message of an error: "No se pudo <esto>.".
 * @type {Readonly<Record<ChannelVerb, string>>}
 */
export const channelActionPhrases: Readonly<Record<ChannelVerb, string>> = {
    [DiscordActions.verbOf(DiscordAction.CrearCanal)]: 'crear el canal',
    [DiscordActions.verbOf(DiscordAction.EditarCanal)]: 'editar el canal',
    [DiscordActions.verbOf(DiscordAction.BorrarCanal)]: 'borrar el canal',
    [DiscordActions.verbOf(DiscordAction.ObtenerCanal)]: 'obtener el canal',
    [DiscordActions.verbOf(DiscordAction.ListarCanales)]: 'listar los canales'
};

/**
 * How many channel actions of each kind a server allows inside one window, for a bot in fewer than
 * ten servers. Deliberately not configurable by whoever writes the bot: a barrier its author can
 * lift is not one. A bigger bot gets more room (see `channelQuotaMaxTier`).
 * @type {Readonly<Record<'crear' | 'editar' | 'borrar', number>>}
 */
export const channelQuota: Readonly<Record<'crear' | 'editar' | 'borrar', number>> = {
    [DiscordActions.verbOf(DiscordAction.CrearCanal)]: 10,
    [DiscordActions.verbOf(DiscordAction.EditarCanal)]: 10,
    [DiscordActions.verbOf(DiscordAction.BorrarCanal)]: 5
};

/**
 * Length of the window the quota counts in, in minutes.
 * @type {number}
 */
export const channelQuotaWindowMinutes = 10;

/**
 * The quota doubles for every order of magnitude of servers the bot is in: ×1 under ten servers,
 * ×2 from ten, ×4 from a hundred, ×8 from a thousand. It stops there, so no bot, however big,
 * has an unbounded allowance. A bot with few servers is the likeliest to be a throwaway one.
 * @type {number}
 */
export const channelQuotaMaxTier = 3;
