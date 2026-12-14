import './lib/consoleRuntime.js';

import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'ready', once: true },
    async run(usuario, cliente) {
        const ctx = { cliente };
        let otro = 1;
        console.log(otro);
    },
});
