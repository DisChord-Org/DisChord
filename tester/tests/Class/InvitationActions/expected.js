import './lib/messageExtensions.js';
import { createInvite, listInvites, deleteInvite } from './lib/invitations.js';
import { chordIterable } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';

import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'channelCreate' },
    async run(canal, cliente) {
        const ctx = { cliente };
        let invitacion = await createInvite(
            ctx,
            canal,
            { max_age: 3600, max_uses: 5, unique: true },
            'bienvenida',
            canal.guildId,
        );
        console.log(invitacion.enlace, invitacion.codigo, invitacion.canalId, invitacion.usos, invitacion.usosMaximos);
        let todas = await listInvites(ctx, canal.guildId);
        for (let una of chordIterable(todas)) {
            console.log(una.codigo);
        }
        await deleteInvite(ctx, invitacion, canal.guildId, 'ya no hace falta');
    },
});
