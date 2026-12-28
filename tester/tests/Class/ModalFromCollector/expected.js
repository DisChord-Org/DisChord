import { Modal, TextInput, Label } from 'seyfert';
import { createMessage } from './lib/createMessage.js';
let Motivo = new Modal()
    .setCustomId('motivo')
    .setTitle('T')
    .setComponents([
        new Label().setLabel('a').setComponent(new TextInput().setCustomId('a').setStyle(1).setRequired(true)),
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

        async function abrir(pulsacion) {
            await pulsacion.modal(Motivo);
        }
        let m = await createMessage(
            undefined,
            {
                content: undefined,
                components: [new ActionRow().setComponents([new Button().setCustomId('a').setLabel('a').setStyle(1)])],
            },
            null,
            ctx,
        );

        let collector = m.createComponentCollector({
            filter: (interaccion) => interaccion.user.id === contexto.author.id,
            idle: 60000,
        });

        collector.run('a', (interaccion) => abrir(interaccion, cliente, contexto));
    }
}
