import './lib/userExtensions.js';
import './lib/consoleRuntime.js';

import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'ready', once: true },
    async run(usuario, cliente) {
        const ctx = { cliente };
        try {
            console.log('Conectado como ' + usuario.nombre);
        } catch {
            console.log('no se pudo');
        }
    },
});
