/**
 * The JavaScript source of what the `channels` runtime module does with `permisos`, the permission
 * overwrites of a channel.
 *
 * The bot writes them with its own permissions, so inside a command whoever ran it has to be able to
 * do it themselves: 'Gestionar roles' (what Discord asks to edit the permissions of a channel) and
 * every permission they give or take away. Without this, managing channels would be enough to get any
 * permission in one. Removing or relaxing it is a change that goes through review.
 *
 * `permisos` adds: what is not named stays as it is, for the other targets and for the other
 * permissions of a target that is named.
 */
export class OverwriteRuntime {
    /**
     * @param {(detail: string) => string} refuse Builds the statement that refuses the action. It
     * receives the text of the refusal as a JavaScript expression and must end the statement with its
     * own `;`. It needs an `action` in scope.
     * @returns {string} The `prepareOverwrites` and `addOverwrites` declarations, indented to sit inside
     * the module. They need `requireId`, `invokerAccess` and `allows`.
     */
    public static render (refuse: (detail: string) => string): string {
        return `    const MANAGE_ROLES = { flag: 'ManageRoles', name: 'Gestionar roles' };

    // the targets as ids, once whoever ran the command is known to be allowed to write every one
    const prepareOverwrites = async (ctx, action, overwrites) => {
        const resolved = await Promise.all(overwrites.map(async (overwrite) => ({
            ...overwrite,
            id: await requireId(overwrite.id, overwrite.type === 0 ? 'rol' : 'miembro', action)
        })));

        if (!ctx.contexto) return resolved;

        const access = await invokerAccess(ctx.cliente, ctx.contexto);

        if (!allows(access, MANAGE_ROLES.flag)) {
            ${refuse(`"Quien ejecuta el comando necesita el permiso '" + MANAGE_ROLES.name + "'."`)}
        }

        if (access.all) return resolved;

        const own = BigInt(access.permissions.bits);

        if (resolved.some(({ allow, deny }) => ((BigInt(allow) | BigInt(deny)) & ~own) !== 0n)) {
            ${refuse('"Quien ejecuta el comando no puede dar ni quitar permisos que no tiene."')}
        }

        return resolved;
    };

    // the overwrites of a channel with the new ones added: only the targets named are returned
    const addOverwrites = (existing, added) => {
        const changed = new Map();

        for (const { id, type, allow, deny } of added) {
            const current = changed.get(id) ?? existing.find(overwrite => sameId(overwrite.id, id));
            const previousAllow = BigInt(current?.allow ?? 0);
            const previousDeny = BigInt(current?.deny ?? 0);

            changed.set(id, {
                id,
                type,
                allow: String((previousAllow & ~BigInt(deny)) | BigInt(allow)),
                deny: String((previousDeny & ~BigInt(allow)) | BigInt(deny))
            });
        }

        return [ ...changed.values() ];
    };`;
    }
}
