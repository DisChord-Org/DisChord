import './lib/userExtensions.js';
import { banMember } from './lib/moderation.js';
import { createMessage } from './lib/createMessage.js';

import { Command, IgnoreCommand, Embed, ActionRow, Button, createStringOption } from 'seyfert';

const options = [
    {
        name: 'objetivo',
        description: 'a quien',
        required: true,
        type: 6,
    },
];

export default class banearCommand extends Command {
    name = 'banear';
    description = 'banea a un usuario';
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

        const { objetivo } = contexto.options;

        try {
            await banMember(ctx, objetivo, contexto.guildId, 'Spam', undefined);
            await createMessage(undefined, { content: 'Hecho' }, null, ctx);
        } catch (err) {
            await createMessage(undefined, { content: 'No pude banearlo: ' + err.message }, null, ctx);
        }
    }
}
