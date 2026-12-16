import { createMessage } from './lib/createMessage.js';

import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'messageUpdate' },
    async run([mensaje, mensajeAnterior], cliente) {
        if (mensaje.author?.id === cliente.botId) return;

        const ctx = { mensaje, cliente };
        await createMessage(undefined, { content: 'eco' }, null, ctx);
    },
});
