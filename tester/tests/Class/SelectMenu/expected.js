import { StringSelectMenu, StringSelectOption } from 'seyfert';
import { createMessage } from './lib/createMessage.js';
let Categoria = new StringSelectMenu()
    .setCustomId('categoria')
    .setPlaceholder('Elige')
    .setOptions([
        new StringSelectOption().setLabel('Soporte').setValue('soporte'),
        new StringSelectOption().setLabel('Ventas').setValue('Ventas'),
    ]);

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

        await createMessage(
            undefined,
            { content: undefined, components: [new ActionRow().setComponents([Categoria])] },
            null,
            ctx,
        );
    }
}
