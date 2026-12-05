import './lib/messageExtensions.js';
import { createMessage } from './lib/createMessage.js';
import './lib/consoleRuntime.js';

import { Command, IgnoreCommand, Embed, ActionRow, Button, createStringOption } from 'seyfert';

export default class AvisarCommand extends Command {
    name = 'avisar';
    description = 'envía un aviso y lo cambia';
    nsfw = false;
    integrationTypes = [0];
    contexts = [0];
    guildId = undefined;
    ignore = undefined;
    aliases = undefined;

    async run(contexto) {
        const cliente = contexto.client;
        const usuario = contexto.author;
        const canal = contexto.interaction
            ? contexto.interaction.channel
            : await cliente.channels.fetch(contexto.channelId);
        const ctx = { cliente, contexto };

        let aviso = await createMessage(undefined, { content: 'aviso' }, null, ctx);
        await aviso.reaccionar('👀');
        await aviso.editar('aviso leído');
        let respuesta = await aviso.responder('gracias');
        (typeof cliente !== 'undefined' && cliente.logger ? cliente.logger : { info: console.log }).info(aviso.id);
        await respuesta.borrar();
        await aviso.borrar('ya no hace falta');
    }
}
