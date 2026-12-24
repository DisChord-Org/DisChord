import { DiscordAction } from "../../types";
import { DiscordActions } from "../../tables/actions";

/**
 * The JavaScript source of `dar rol`, `quitar rol` and `borrar rol`, which the `moderation` runtime module embeds:
 * it uses that module's `prepare`, `prepareServer`, `idOf`, `canonical`, `positionOf`, `statusOf` and `fail`.
 */
export class RoleRuntime {
    /**
     * The barrier is on the role, not on the member who gets or loses it: it must exist in the
     * server, not be `@everyone` (nor, to be deleted, managed by an integration) and, inside a command, be below the highest role of whoever ran it
     * unless they own the server. The roles are read from Discord, not from the cache, and before
     * the quota is spent. The routes are called through the proxy because Seyfert's `addRole` and
     * `removeRole` take no reason; `roles.delete` takes it.
     */
    public static render (): string {
        const give = DiscordActions.rows[DiscordAction.DarRol];
        const remove = DiscordActions.rows[DiscordAction.QuitarRol];
        const destroy = DiscordActions.rows[DiscordAction.BorrarRol];

        return `
    const requireRole = async (cliente, guildId, roleId, invoker, action, verbs = "dar ni quitar") => {
        if (roleId === guildId) {
            fail(action, "El rol @everyone no se puede " + verbs + ".");
        }

        const roles = await cliente.roles.list(guildId, true);
        const role = roles.find((candidate) => canonical(candidate.id) === roleId);

        if (!role || !Number.isInteger(role.position)) {
            fail(action, "El rol no existe en este servidor o no se pudo leer.");
        }

        if (invoker) await requireRoleBelow(cliente, guildId, role, invoker, action);

        return role;
    };

    const requireRoleBelow = async (cliente, guildId, role, invoker, action) => {

        const guild = await cliente.guilds.fetch(guildId);
        const ownerId = canonical(guild && guild.ownerId);

        if (!ownerId) {
            fail(action, "No se pudo comprobar quién es el dueño del servidor.");
        }

        if (canonical(invoker.id) === ownerId) return;

        if (role.position >= await positionOf(invoker)) {
            fail(action, "El rol no está por debajo del más alto de quien ejecuta el comando.");
        }
    };

    const changeRole = async (ctx, user, role, guild, reason, action, method) => {
        let roleId;

        const { cliente, guildId, targetId, reason: finalReason } = await prepare(ctx, user, guild, reason, action, async (found) => {
            roleId = await idOf(role, 'rol', action);
            await requireRole(found.cliente, found.guildId, roleId, found.invoker, action);
        });

        try {
            await cliente.proxy.guilds(guildId).members(targetId).roles(roleId)[method]({ reason: finalReason });
        } catch (error) {
            if (statusOf(error) === 403) {
                fail(action, "El rol del bot no está por encima del rol que quiere dar o quitar, o el bot no tiene el permiso 'Gestionar roles'.");
            }

            throw error;
        }
    };

    export const ${give.helper} = async (ctx, user, role, guild, reason) =>
        changeRole(ctx, user, role, guild, reason, '${DiscordActions.verbOf(DiscordAction.DarRol)}', 'put');

    export const ${remove.helper} = async (ctx, user, role, guild, reason) =>
        changeRole(ctx, user, role, guild, reason, '${DiscordActions.verbOf(DiscordAction.QuitarRol)}', 'delete');

    export const ${destroy.helper} = async (ctx, role, guild, reason) => {
        const action = '${DiscordActions.verbOf(DiscordAction.BorrarRol)}';

        const { cliente, guildId, targetId, reason: finalReason } = await prepareServer(ctx, guild, reason, action, () => idOf(role, 'rol', action), async (found) => {
            const current = await requireRole(found.cliente, found.guildId, found.targetId, found.invoker, action, "borrar");

            if (current.managed) {
                fail(action, "El rol lo gestiona una integración (un bot, los potenciadores...) y no se puede borrar.");
            }
        });

        try {
            await cliente.roles.delete(guildId, targetId, finalReason);
        } catch (error) {
            if (statusOf(error) === 403) {
                fail(action, "El rol del bot no está por encima del rol que quiere borrar, o el bot no tiene el permiso 'Gestionar roles'.");
            }

            throw error;
        }
    };
`;
    }
}
