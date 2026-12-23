import './lib/channelExtensions.js';
import { createChannel, editChannel } from './lib/channels.js';

import { Command, IgnoreCommand, Embed, ActionRow, Button, createStringOption } from 'seyfert';

export default class aCommand extends Command {
    name = 'a';
    description = 'd';
    nsfw = false;
    integrationTypes = [0];
    contexts = [0];
    guildId = undefined;
    ignore = undefined;
    aliases = undefined;

    async run(contexto) {
        const cliente = contexto.client;
        const usuario = contexto.author;
        const canal = contexto.interaction
            ? contexto.interaction.channel
            : await cliente.channels.fetch(contexto.channelId);
        const ctx = { cliente, contexto };

        await createChannel(ctx, contexto.guildId, { name: 'staff' }, [
            { type: 0, id: '1', allow: '0', deny: '1024' },
            { type: 1, id: usuario, allow: '3072', deny: '0' },
        ]);
        await editChannel(ctx, canal, {}, undefined, contexto.guildId, [
            { type: 0, id: '2', allow: '1125899906850816', deny: '131072' },
        ]);
    }
}
