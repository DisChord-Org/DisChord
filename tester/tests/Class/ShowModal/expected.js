import { Modal, TextInput, Label } from 'seyfert';
let Motivo = new Modal()
    .setCustomId('motivo')
    .setTitle('T')
    .setComponents([
        new Label()
            .setLabel('Que pasa')
            .setComponent(
                new TextInput()
                    .setCustomId('razon')
                    .setStyle(2)
                    .setRequired(true)
                    .setLength({ min: undefined, max: 500 }),
            ),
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

        await (contexto.interaction
            ? contexto.interaction.modal(Motivo)
            : Promise.reject(
                  new Error('Un modal solo se puede mostrar desde un comando slash, no desde uno con prefijo.'),
              ));
    }
}
