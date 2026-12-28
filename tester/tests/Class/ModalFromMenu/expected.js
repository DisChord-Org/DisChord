import { Modal, TextInput, Label } from 'seyfert';
let Motivo = new Modal()
    .setCustomId('motivo')
    .setTitle('T')
    .setComponents([
        new Label().setLabel('a').setComponent(new TextInput().setCustomId('a').setStyle(1).setRequired(true)),
    ]);

import { ComponentCommand, ModalCommand, Embed, ActionRow, Button } from 'seyfert';

export default class CategoriaComponent extends ComponentCommand {
    componentType = 'StringSelect';
    customId = 'categoria';

    async run(contexto) {
        const cliente = contexto.client;
        const interaccion = contexto.interaction;
        const usuario = contexto.interaction.user;
        const miembro = contexto.interaction.member;
        const canal = contexto.interaction.channel;
        const servidorId = contexto.interaction.guildId;
        const valores = contexto.interaction.values;
        const ctx = { cliente, contexto, componente: contexto };

        try {
            await interaccion.modal(Motivo);
        } finally {
            if (!interaccion.replied) await contexto.deferUpdate().catch(() => {});
        }
    }
}
