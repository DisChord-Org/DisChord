import './lib/messageExtensions.js';
import './lib/userExtensions.js';
import './lib/consoleRuntime.js';

import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'messageDelete' },
    async run(mensaje, cliente) {
        const mensajeId = mensaje.id;
        const canalId = mensaje.channelId;
        const servidorId = mensaje.guildId;
        mensaje = mensaje.author ? mensaje : undefined;
        const ctx = { mensaje, cliente };
        console.log(mensajeId, canalId, servidorId);
        if (mensaje) {
            console.log(mensaje.autor.nombre);
        }
    },
});
