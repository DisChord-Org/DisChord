import './lib/messageExtensions.js';
import { createMessage } from './lib/createMessage.js';
import { chordIterable } from './lib/runtimeHelpers.js';

import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'messageCreate' },
    async run(mensaje, cliente) {
        if (mensaje.author.id === cliente.botId) return;

        const ctx = { mensaje, cliente };
        async function archivar(m) {
            await m.reaccionar('📌');
        }
        if (mensaje.contenido == '!ping') {
            let respuesta = await mensaje.responder('pong');
            await respuesta.editar('pong ' + mensaje.contenido);
            await respuesta.borrar();
            await mensaje.reaccionar('👍');
            await archivar(mensaje);
            await mensaje.borrar('comando atendido');
        }
        let textos = ['a', 'b'];
        for (let texto of chordIterable(textos)) {
            let otro = await createMessage(undefined, { content: texto }, null, ctx);
            await otro.reaccionar(texto);
        }
    },
});
