/**
 * Fakes of the Seyfert pieces the `channels`, `moderation` and `invitations` runtime modules read to know what whoever
 * ran a command can do: the permissions of their roles in the server and the overwrites of a channel.
 * Shared by the runtime tests so they all describe a member and a channel the same way.
 */

/** The bits of Discord the fakes name. */
const FLAGS: Record<string, bigint> = {
    CreateInstantInvite: BigInt(0x1),
    KickMembers: BigInt(0x2),
    BanMembers: BigInt(0x4),
    Administrator: BigInt(0x8),
    ManageChannels: BigInt(0x10),
    ManageGuild: BigInt(0x20),
    ViewChannel: BigInt(0x400),
    SendMessages: BigInt(0x800),
    ReadMessageHistory: BigInt(0x10000),
    ManageRoles: BigInt(0x10000000)
};

/** The bit of a permission, by its name. */
export const bitOf = (flag: string): bigint => FLAGS[flag];

/**
 * @returns A permissions field like Seyfert's: its `bits`, and a `has` that lets `Administrator` through.
 */
export function permissionsOf (flags: string[]): { bits: bigint; has: (needed: string[]) => boolean } {
    const bits = flags.reduce((all, flag) => all | FLAGS[flag], BigInt(0));
    const holds = (flag: string) => (bits & FLAGS[flag]) === FLAGS[flag];

    return { bits, has: (needed: string[]) => holds('Administrator') || needed.every(holds) };
}

/**
 * @returns A member of `guildId` whose roles (`@everyone` included) give `flags` in the whole server.
 * `extra` adds or replaces fields, such as the `permissions` of an interaction.
 */
export function memberOf (id: string, guildId: string, flags: string[], extra: Record<string, unknown> = {}): any {
    return { id, roles: { keys: [ guildId ], permissions: async () => permissionsOf(flags) }, ...extra };
}

/**
 * @returns The overwrites of a channel of `guildId`: none, or one that hides it from `@everyone`.
 */
export function overwritesOf (guildId: string, visible: boolean): any[] {
    return visible ? [] : [ { id: guildId, type: 0, allow: '0', deny: String(FLAGS.ViewChannel) } ];
}

/** The owner of every fake server: nobody in the tests unless they say so. */
export const OWNER_ID = '999';
