import './lib/channelExtensions.js';
import { createChannel } from './lib/channels.js';

import { ComponentCommand, ModalCommand, Embed, ActionRow, Button } from 'seyfert';

export default class AbrirComponent extends ComponentCommand {
    componentType = 'Button';
    customId = 'abrir';

    async run(contexto) {
        const cliente = contexto.client;
        const interaccion = contexto.interaction;
        const usuario = contexto.interaction.user;
        const miembro = contexto.interaction.member;
        const canal = contexto.interaction.channel;
        const servidorId = contexto.interaction.guildId;
        const ctx = { cliente, componente: contexto };

        try {
            await createChannel(ctx, servidorId, { name: 'ticket' });
        } finally {
            if (!interaccion.replied) await contexto.deferUpdate().catch(() => {});
        }
    }
}
