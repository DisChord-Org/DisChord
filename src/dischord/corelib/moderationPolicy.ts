import { ActionVerb, DiscordAction } from "../types";
import { DiscordActions } from "../tables/actions";

/** The verbs of the moderation actions, which the runtime module keys its policy by. */
type ModerationVerb = ActionVerb<Extract<DiscordAction, `${string} miembro` | `${string} usuario`>>;

/**
 * What each action is called in the message of an error: "No se pudo <esto>.".
 * @type {Readonly<Record<ModerationVerb, string>>}
 */
export const moderationActionPhrases: Readonly<Record<ModerationVerb, string>> = {
    [DiscordActions.verbOf(DiscordAction.BanearMiembro)]: 'banear al usuario',
    [DiscordActions.verbOf(DiscordAction.DesbanearUsuario)]: 'desbanear al usuario',
    [DiscordActions.verbOf(DiscordAction.ExpulsarMiembro)]: 'expulsar al miembro'
};

/**
 * The permission whoever runs a command needs for each action: the bot acts with its own
 * permissions, not theirs. Unbanning needs the same one as banning.
 * @type {Readonly<Record<ModerationVerb, { flag: string; name: string }>>}
 */
export const moderationPermissions: Readonly<Record<ModerationVerb, { flag: string; name: string }>> = {
    [DiscordActions.verbOf(DiscordAction.BanearMiembro)]: { flag: 'BanMembers', name: 'Banear miembros' },
    [DiscordActions.verbOf(DiscordAction.DesbanearUsuario)]: { flag: 'BanMembers', name: 'Banear miembros' },
    [DiscordActions.verbOf(DiscordAction.ExpulsarMiembro)]: { flag: 'KickMembers', name: 'Expulsar miembros' }
};

/**
 * How many moderation actions of each kind a server allows inside one window, for a bot in fewer
 * than ten servers. Deliberately not configurable by whoever writes the bot: a barrier its author can
 * lift is not one. A bigger bot gets more room (see `moderationQuotaMaxTier`).
 * @type {Readonly<Record<ModerationVerb, number>>}
 */
export const moderationQuota: Readonly<Record<ModerationVerb, number>> = {
    [DiscordActions.verbOf(DiscordAction.BanearMiembro)]: 3,
    [DiscordActions.verbOf(DiscordAction.DesbanearUsuario)]: 5,
    [DiscordActions.verbOf(DiscordAction.ExpulsarMiembro)]: 5
};

/**
 * Length of the window the quota counts in, in minutes.
 * @type {number}
 */
export const moderationQuotaWindowMinutes = 10;

/**
 * The quota doubles for every order of magnitude of servers the bot is in: ×1 under ten servers,
 * ×2 from ten, ×4 from a hundred, ×8 from a thousand. It stops there, so no bot, however big,
 * has an unbounded allowance.
 * @type {number}
 */
export const moderationQuotaMaxTier = 3;
