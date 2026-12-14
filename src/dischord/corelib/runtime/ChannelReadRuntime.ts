import { ChannelPayload, ChannelProperty, DiscordAction } from "../../types";
import { DiscordActions } from "../../tables/actions";

/**
 * The JavaScript source of the reading half of the `channels` runtime module: the helpers behind
 * `obtener canal` and `listar canales`, and what only they use (the filters of a list, what whoever
 * ran the command can see, the search by name and the lookup by id inside a command). Kept apart
 * so the module stays short; it changes nothing on the server, so it has no quota.
 *
 * The emitted code expects the module that embeds it to declare `WHAT`, `idOf`, `requireId`,
 * `requireClient`, `requireContextGuild`, `viewerOf` and `sameId`. Its barriers (the server of the
 * channel and what whoever ran the command can see) keep the bot from reading for them what they
 * could not, so a change here goes through review like one to the module.
 */
export class ChannelReadRuntime {
    /**
     * @returns {string} The reading helpers and their declarations, indented to sit inside the module.
     */
    public static render (): string {
        return `    // the channels of a list that pass the filters of listar canales (or the ones that narrow a search by name)
    const narrow = async (channels, filters) => {
        if (!filters) return channels;

        if (filters.type !== undefined) channels = channels.filter(channel => channel.type === filters.type);

        if (filters.${ChannelPayload.Parent} !== undefined) {
            const parentId = await idOf(filters.${ChannelPayload.Parent});
            channels = channels.filter(channel => channel.parentId === parentId);
        }

        // names are compared whole or by a part of them, ignoring case and nothing else
        if (filters.name !== undefined) {
            const wanted = String(await filters.name).toLowerCase();
            channels = channels.filter(channel => String(channel.name).toLowerCase() === wanted);
        }

        if (filters.nameContains !== undefined) {
            const part = String(await filters.nameContains).toLowerCase();
            channels = channels.filter(channel => String(channel.name).toLowerCase().includes(part));
        }

        return channels;
    };

    // inside a command, only what whoever ran it can see
    const visibleTo = async (ctx, channels) => {
        if (!ctx.contexto) return channels;

        const sees = await viewerOf(ctx);
        const visible = await Promise.all(channels.map(sees));

        return channels.filter((_, index) => visible[index]);
    };

    // obtener canal { nombre ... }: the one channel of the server with that name. What whoever ran the
    // command can not see is left out BEFORE counting, so neither "none" nor "there are N" says that
    // a channel they can not see exists.
    const findByName = async (ctx, cliente, guild, name, filters, action) => {
        const guildId = await requireId(guild, '${ChannelProperty.Servidor}', action);

        // the permissions are those of the invoker in the server the command runs in
        if (ctx.contexto && !sameId(ctx.contexto.guildId, guildId)) {
            throw new Error("DisChord Error: No se pudo " + WHAT[action] + ". El canal no pertenece al servidor del contexto.");
        }

        const wanted = await name;
        const channels = await visibleTo(ctx, await narrow(await cliente.guilds.channels.list(guildId), { ...filters, name: wanted }));

        if (channels.length === 0) {
            throw new Error("DisChord Error: No se pudo " + WHAT[action] + ". No hay ningún canal llamado '" + wanted + "'.");
        }

        if (channels.length > 1) {
            throw new Error("DisChord Error: No se pudo " + WHAT[action] + ". Hay " + channels.length + " canales llamados '" + wanted + "'; precisa con 'categoria' o 'tipo'.");
        }

        return channels[0];
    };

    // obtener canal { id ... } inside a command: a channel that does not exist, one of another server and one
    // whoever ran the command can not see get the same answer, so it does not tell which of the three it was
    const findVisibleById = async (ctx, cliente, channelId, expectedGuildId, action) => {
        requireContextGuild(ctx, expectedGuildId ?? ctx.contexto.guildId, action);

        const missing = () => new Error("DisChord Error: No se pudo " + WHAT[action] + ". No hay ningún canal con el identificador '" + channelId + "'.");
        let found;

        try {
            found = await cliente.channels.fetch(channelId);
        } catch (error) {
            const status = error && error.metadata ? error.metadata.status : error && error.status;
            if (status === 404 || status === 403) throw missing();

            throw error;
        }

        if (!found || !sameId(found.guildId, ctx.contexto.guildId) || !(await (await viewerOf(ctx))(found))) throw missing();

        return found;
    };

    export const ${DiscordActions.rows[DiscordAction.ObtenerCanal].helper} = async (ctx, channel, guild, name, filters) => {
        const action = '${DiscordActions.verbOf(DiscordAction.ObtenerCanal)}';
        const cliente = requireClient(ctx, action);

        if (name !== undefined) return await findByName(ctx, cliente, guild, name, filters, action);

        const channelId = await requireId(channel, '${ChannelProperty.Id}', action);
        const expectedGuildId = await idOf(guild);

        if (ctx.contexto) return await findVisibleById(ctx, cliente, channelId, expectedGuildId, action);

        const found = await cliente.channels.fetch(channelId);

        if (expectedGuildId && !sameId(found.guildId, expectedGuildId)) {
            throw new Error("DisChord Error: No se pudo " + WHAT[action] + ". El canal no pertenece al servidor del contexto.");
        }

        return found;
    };

    export const ${DiscordActions.rows[DiscordAction.ListarCanales].helper} = async (ctx, guild, filters) => {
        const action = '${DiscordActions.verbOf(DiscordAction.ListarCanales)}';
        const cliente = requireClient(ctx, action);

        const guildId = await requireId(guild, '${ChannelProperty.Servidor}', action);
        requireContextGuild(ctx, guildId, action);
        const channels = await narrow(await cliente.guilds.channels.list(guildId), filters);

        // a command lists only what whoever ran it can see
        return await visibleTo(ctx, channels);
    };`;
    }
}
