import './lib/messageExtensions.js';
import { readMessages } from './lib/channels.js';
import { chordIterable } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';

import { ComponentCommand, ModalCommand, Embed, ActionRow, Button } from 'seyfert';

export default class CerrarComponent extends ComponentCommand {
    componentType = 'Button';
    customId = 'cerrar';

    async run(contexto) {
        const cliente = contexto.client;
        const interaccion = contexto.interaction;
        const usuario = contexto.interaction.user;
        const miembro = contexto.interaction.member;
        const canal = contexto.interaction.channel;
        const servidorId = contexto.interaction.guildId;
        const ctx = { cliente, contexto, componente: contexto };

        try {
            let mensajes = await readMessages(ctx, canal, 200, servidorId);
            for (let m of chordIterable(mensajes)) {
                console.log(m.contenido);
            }
        } finally {
            if (!interaccion.replied) await contexto.deferUpdate().catch(() => {});
        }
    }
}
