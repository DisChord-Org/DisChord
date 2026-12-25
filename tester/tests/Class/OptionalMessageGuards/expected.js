import './lib/messageExtensions.js';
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
        if (mensaje) {
            console.log(mensaje.contenido);
        }
        let texto = mensaje && mensaje.contenido;
        try {
            console.log(mensaje.contenido);
        } catch (error) {
            console.log(mensajeId);
        }
        if (!mensaje) {
            return;
        }
        console.log(mensaje.contenido);
    },
});
