import { Container, TextDisplay, Section, Thumbnail, Separator, MediaGallery, MediaGalleryItem } from 'seyfert';
import { createMessage } from './lib/createMessage.js';
let AbrirTicket = new Button().setCustomId('abrir-ticket').setLabel('Abrir').setStyle(1);

let Panel = new Container()
    .setColor('Green')
    .setComponents(
        new TextDisplay().setContent(String('# Soporte')),
        new Section()
            .setComponents(new TextDisplay().setContent(String('a')), new TextDisplay().setContent(String('b')))
            .setAccessory(AbrirTicket),
        new Separator().setDivider(true).setSpacing(2),
        new MediaGallery().setItems(['https://x/y.png'].map((url) => new MediaGalleryItem().setMedia(url))),
        new ActionRow().setComponents([AbrirTicket]),
    );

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

        await createMessage(undefined, { content: undefined, components: [Panel], flags: 32768 }, null, ctx);
    }
}
