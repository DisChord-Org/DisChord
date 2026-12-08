import './lib/messageExtensions.js';
import './lib/consoleRuntime.js';

import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'messageCreate' },
    async run(mensaje, cliente) {
        if (mensaje.author.id === cliente.botId) return;

        const ctx = { mensaje, cliente };
        console.log(mensaje.contenido);
    },
});
