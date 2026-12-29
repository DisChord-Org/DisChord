/**
 * The JavaScript source of what the `channels` and `moderation` runtime modules know about whoever ran
 * a command: the permissions they have in the whole server and, for `channels`, the channels they can
 * see. Written once so the two modules cannot drift apart.
 *
 * Neither starts from `member.permissions`: in a slash command Discord sends there what the member has
 * in the channel the command ran in, overwrites included, so a permission given by an overwrite on one
 * channel would pass for the whole server, and the visibility of every channel would start from that
 * one. The base is the server: the roles of the member and `@everyone`. The owner of the server has
 * every permission whatever their roles (as Discord and Seyfert's own gate treat them), and so does
 * `Administrator`; a member in timeout has none to lend the bot. The visibility of a channel is that
 * base with the overwrites of that channel, applied as Discord does.
 *
 * Seyfert's `channel.memberPermissions` is not used: it starts from `member.permissions` when the
 * member carries it, and it reads the overwrites only from the cache, as none when that cache is off.
 *
 * Removing or relaxing any of this lets whoever runs a command act or read beyond what they could do
 * themselves, so a change here is a change to both modules and goes through review.
 */
export class InvokerRuntime {
    /**
     * @param {(detail: string) => string} refuse Builds the statement that refuses the action. It
     * receives the text of the refusal as a JavaScript expression and must end the statement with its
     * own `;`. It needs an `action` in scope.
     * @returns {string} The `invokerAccess`, `allows` and `requireInvoker` declarations, indented to sit
     * inside the module. They need `sameId`.
     */
    public static renderAccess (refuse: (detail: string) => string): string {
        return `    // the bit of Administrator, fixed by Discord
    const ADMINISTRATOR = 0x8n;

    // what whoever ran the command has in the whole server (their roles and @everyone), never
    // member.permissions: in a slash command that is what they have in the channel it ran in
    const invokerAccess = async (cliente, contexto) => {
        const member = contexto.member;
        const guild = await cliente.guilds.fetch(contexto.guildId);

        // the owner has every permission, whatever their roles
        if (guild && sameId(guild.ownerId, member.id)) return { member, all: true };

        const permissions = await member.roles.permissions();
        const all = (BigInt(permissions.bits) & ADMINISTRATOR) === ADMINISTRATOR;

        // a member in timeout keeps only what lets them read
        const timedOut = !all && member.communicationDisabledUntilTimestamp > Date.now();

        return { member, all, timedOut, permissions };
    };

    // whether an access has a permission in the whole server
    const allows = (access, flag) => access.all || (!access.timedOut && access.permissions.has([flag]));

    // inside a command, whoever ran it needs, in the whole server, the permission the bot is about to use for them
    const requireInvoker = async (ctx, action, permission) => {
        const { contexto } = ctx;
        if (!contexto) return undefined;

        if (!contexto.member) {
            ${refuse('"Solo se puede desde un servidor."')}
        }

        const access = await invokerAccess(ctx.cliente, contexto);

        if (access.timedOut) {
            ${refuse('"Quien ejecuta el comando está aislado temporalmente."')}
        }

        if (!allows(access, permission.flag)) {
            ${refuse(`"Quien ejecuta el comando necesita el permiso '" + permission.name + "'."`)}
        }

        return contexto.member;
    };`;
    }

    /**
     * @returns {string} The `overwritesOf`, `canSee` and `viewerOf` declarations, indented to sit inside
     * the module. They need `sameId` and the declarations of `renderAccess`.
     */
    public static renderVisibility (): string {
        return `    // the bit of ViewChannel, fixed by Discord
    const VIEW_CHANNEL = 0x400n;

    // the overwrites of the channels of a server. Seyfert keeps them apart from the channel, whose objects
    // do not carry them: from their cache, and when it is off or does not have a channel, from the channels
    // of the server as Discord gives them, asked once for the whole call. A channel not found has none to
    // give (undefined), which is not the same as having none ([]).
    const overwritesOf = (cliente, guildId) => {
        let listed;

        return async (channelId) => {
            const cached = cliente.cache && cliente.cache.overwrites ? await cliente.cache.overwrites.raw(channelId) : undefined;
            if (cached) return cached;

            listed ??= cliente.proxy.guilds(guildId).channels.get();
            const raw = (await listed).find(channel => sameId(channel.id, channelId));

            return raw ? raw.permission_overwrites ?? [] : undefined;
        };
    };

    // whether an access sees a channel, as Discord computes it: the permissions of the server, then the
    // overwrites of @everyone, of the roles of the member all together and of the member, in that order
    const canSee = (access, overwrites, guildId, needed = VIEW_CHANNEL) => {
        if (access.all) return true;
        if (!overwrites) return false;

        const roles = access.member.roles && access.member.roles.keys ? access.member.roles.keys : [];
        let bits = BigInt(access.permissions.bits);

        const apply = (matching) => {
            let allow = 0n, deny = 0n;

            for (const overwrite of matching) {
                allow |= BigInt(overwrite.allow);
                deny |= BigInt(overwrite.deny);
            }

            bits = (bits & ~deny) | allow;
        };

        apply(overwrites.filter(overwrite => sameId(overwrite.id, guildId)));
        apply(overwrites.filter(overwrite => overwrite.type === 0 && !sameId(overwrite.id, guildId) && roles.some(role => sameId(role, overwrite.id))));
        apply(overwrites.filter(overwrite => overwrite.type === 1 && sameId(overwrite.id, access.member.id)));

        return (bits & needed) === needed;
    };

    // inside a command, whether whoever ran it can see a channel of the server the command runs in,
    // worked out once for every channel the call looks at
    const viewerOf = async (ctx) => {
        const { cliente, contexto } = ctx;
        if (!contexto.member) return async () => false;

        const access = await invokerAccess(cliente, contexto);
        const overwrites = overwritesOf(cliente, contexto.guildId);

        return async (channel, needed) => canSee(access, await overwrites(channel.id), contexto.guildId, needed);
    };`;
    }
}
