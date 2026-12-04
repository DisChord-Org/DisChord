import './lib/channelExtensions.js';
import { getChannel, listChannels, createChannel, editChannel, deleteChannel } from './lib/channels.js';

import { Command, IgnoreCommand, Embed, ActionRow, Button, createStringOption } from 'seyfert';

const options = [
    {
        name: 'motivo',
        description: 'el motivo',
        required: false,
        type: 3,
    },
    {
        name: 'sitio',
        description: 'la posicion',
        required: true,
        type: 10,
    },
];

export default class CanalesCommand extends Command {
    name = 'canales';
    description = 'gestiona canales';
    nsfw = false;
    integrationTypes = [0];
    contexts = [0];
    guildId = undefined;
    ignore = undefined;
    aliases = undefined;

    options = options;

    async run(contexto) {
        const cliente = contexto.client;
        const usuario = contexto.author;
        const canal = contexto.interaction
            ? contexto.interaction.channel
            : await cliente.channels.fetch(contexto.channelId);
        const ctx = { cliente, contexto };

        const { motivo, sitio } = contexto.options;

        let algo = true;
        let padre = await getChannel(ctx, '123', contexto.guildId);
        let porNombre = await getChannel(ctx, undefined, contexto.guildId, 2024, { parent_id: padre });
        let lista = await listChannels(ctx, contexto.guild, {
            parent_id: canal.parentId,
            name: 'general',
            nameContains: 20,
        });
        await createChannel(ctx, contexto.guildId, {
            name: 'sala-' + sitio,
            topic: canal.topic,
            nsfw: algo,
            parent_id: padre,
            position: sitio,
            rate_limit_per_user: canal.rateLimitPerUser,
        });
        await editChannel(ctx, porNombre, { type: 2, bitrate: 64000, user_limit: 10 }, motivo, contexto.guildId);
        await deleteChannel(ctx, '123', 'limpieza de ' + motivo, contexto.guildId);
    }
}
