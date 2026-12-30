import { Embed, ActionRow, Button } from 'seyfert';
import { createMessage } from './lib/createMessage.js';
import { contextFor } from './lib/context.js';
export async function avisar(destino) {
    await createMessage(
        destino,
        {
            content: 'a',
            components: [
                new ActionRow().setComponents([new Button().setCustomId('cerrar').setLabel('Cerrar').setStyle(4)]),
            ],
        },
        null,
        contextFor(),
    );
}
