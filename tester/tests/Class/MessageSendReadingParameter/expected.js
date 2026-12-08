import './lib/messageExtensions.js';
import { createMessage } from './lib/createMessage.js';

import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'messageCreate' },
    async run(mensaje, cliente) {
        if (mensaje.author.id === cliente.botId) return;

        const ctx = { mensaje, cliente };
        await createMessage(undefined, { content: mensaje.contenido }, null, ctx);
    },
});
