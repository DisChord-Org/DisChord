import { createMessage } from './lib/createMessage.js';
let AbrirTicket = new Button().setCustomId('abrir-ticket').setLabel('Abrir').setStyle(1);

function pulsado(i) {}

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

        let m = await createMessage(
            undefined,
            { content: undefined, components: [new ActionRow().setComponents([AbrirTicket])] },
            null,
            ctx,
        );

        let collector = m.createComponentCollector({
            filter: (interaccion) => interaccion.user.id === contexto.author.id,
            idle: 60000,
        });

        collector.run('abrir-ticket', (interaccion) => pulsado(interaccion, cliente, contexto));
    }
}
