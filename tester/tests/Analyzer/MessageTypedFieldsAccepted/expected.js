import { createMessage } from './lib/createMessage.js';
let Fijo = new Button().setCustomId('fijo').setLabel('Fijo').setStyle(1).setEmoji({ id: '123', nombre: 'estrella' });
function filtrar(interaccion) {
    return true;
}

import { Command, IgnoreCommand, Embed, ActionRow, Button, createStringOption } from 'seyfert';

const options = [
    {
        name: 'nota',
        description: 'una nota',
        required: false,
        type: 3,
    },
    {
        name: 'veces',
        description: 'cuantas',
        required: true,
        type: 10,
    },
];

export default class PruebaCommand extends Command {
    name = 'prueba';
    description = 'prueba';
    nsfw = false;
    integrationTypes = [0];
    contexts = [0];
    guildId = [];
    ignore = undefined;
    aliases = ['p', 'pr'];

    options = options;

    async run(contexto) {
        const cliente = contexto.client;
        const usuario = contexto.author;
        const canal = contexto.interaction
            ? contexto.interaction.channel
            : await cliente.channels.fetch(contexto.channelId);
        const ctx = { cliente, contexto };

        const { nota, veces } = contexto.options;

        let algo = 5;
        let marca = 'b-' + veces;
        let destino = '123';
        let m = await createMessage(
            destino,
            {
                content: nota,
                components: [
                    new ActionRow().setComponents([
                        Fijo,
                        new Button()
                            .setCustomId(marca)
                            .setLabel('' + veces)
                            .setStyle(2)
                            .setEmoji('🔥'),
                        new Button().setCustomId(algo).setLabel(nota).setStyle(4).setEmoji(contexto.emoji),
                    ]),
                ],
                embeds: [
                    new Embed()

                        .setTitle('a')

                        .addFields({ name: 't', value: 'd', inline: algo }, { name: 'u', value: 'd', inline: true }),
                ],
            },
            null,
            ctx,
        );
        await createMessage(undefined, { content: 5 }, null, ctx);

        let collector = m.createComponentCollector({
            filter: (interaccion) => filtrar(interaccion, cliente, contexto),
            idle: algo,
        });
    }
}
