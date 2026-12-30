import './lib/embedExtensions.js';
import './lib/messageExtensions.js';
import './lib/userExtensions.js';
import { chordIterable } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';

import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'messageCreate' },
    async run(mensaje, cliente) {
        if (mensaje.author.id === cliente.botId) return;

        const ctx = { mensaje, cliente };
        let fecha = mensaje.fecha;
        let autor = mensaje.autorInteraccion;
        let embeds = mensaje.embeds;
        for (let embed of chordIterable(mensaje.embeds)) {
            let titulo = embed.titulo;
            let descripcion = embed.descripcion;
            let enlace = embed.url;
            let imagen = embed.imagen;
            let miniatura = embed.miniatura;
        }
        if (autor) {
            console.log(autor.nombre);
        }
    },
});
