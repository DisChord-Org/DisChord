import './lib/userExtensions.js';
import { createMessage } from './lib/createMessage.js';

import { ComponentCommand, ModalCommand, Embed, ActionRow, Button } from 'seyfert';

export default class CerrarTicketComponent extends ComponentCommand {
    componentType = 'Button';
    customId = 'cerrar-ticket';

    async filter(contexto) {
        const cliente = contexto.client;
        const interaccion = contexto.interaction;
        const usuario = contexto.interaction.user;
        const miembro = contexto.interaction.member;
        const canal = contexto.interaction.channel;
        const servidorId = contexto.interaction.guildId;
        const ctx = { cliente, contexto, componente: contexto };
        if (await canal.name.startsWith('ticket-')) return true;

        if (!interaccion.replied) await contexto.deferUpdate().catch(() => {});
        return false;
    }

    async run(contexto) {
        const cliente = contexto.client;
        const interaccion = contexto.interaction;
        const usuario = contexto.interaction.user;
        const miembro = contexto.interaction.member;
        const canal = contexto.interaction.channel;
        const servidorId = contexto.interaction.guildId;
        const ctx = { cliente, contexto, componente: contexto };

        try {
            await createMessage(undefined, { content: 'adios ' + usuario.nombre }, null, ctx);
        } finally {
            if (!interaccion.replied) await contexto.deferUpdate().catch(() => {});
        }
    }
}
