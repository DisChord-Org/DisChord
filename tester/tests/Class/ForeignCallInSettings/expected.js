import { createMessage } from './lib/createMessage.js';
import { hostname } from 'node:os';

import { Command, IgnoreCommand, Embed, ActionRow, Button, createStringOption } from 'seyfert';

export default class verCommand extends Command {
    name = 'ver';
    description = hostname();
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

        let m = await createMessage(undefined, { content: 'h' }, null, ctx);

        let collector = m.createComponentCollector({
            filter: (interaccion) => hostname()(interaccion, cliente, contexto),
            idle: 60000,
        });
    }
}
