import { createMessage } from './lib/createMessage.js';

import { ComponentCommand, ModalCommand, Embed, ActionRow, Button } from 'seyfert';

export default class MotivoComponent extends ModalCommand {
    customId = 'otro';

    async run(contexto) {
        const cliente = contexto.client;
        const interaccion = contexto.interaction;
        const usuario = contexto.interaction.user;
        const miembro = contexto.interaction.member;
        const canal = contexto.interaction.channel;
        const servidorId = contexto.interaction.guildId;
        const campos = Object.fromEntries(
            contexto.components.map(({ component }) => [component.customId, component.value ?? component.values]),
        );
        const ctx = { cliente, contexto, componente: contexto };

        try {
            await createMessage(undefined, { content: campos.razon }, null, ctx);
        } finally {
            if (!interaccion.replied)
                await contexto
                    .deferReply(true)
                    .then(() => contexto.deleteResponse())
                    .catch(() => {});
        }
    }
}
