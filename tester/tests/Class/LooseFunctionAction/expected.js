import './lib/channelExtensions.js';
import { createChannel } from './lib/channels.js';
import { contextFor, runWithContext } from './lib/context.js';
async function abrir(nombre) {
    await createChannel(contextFor(['canalCreado']), contextFor().servidor, { name: nombre });
}

import { Command, IgnoreCommand, Embed, ActionRow, Button, createStringOption } from 'seyfert';

export default class xCommand extends Command {
    name = 'x';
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

        await runWithContext({ ...ctx, servidor: contexto.guildId }, async () => {
            await abrir('a');
        });
    }
}
