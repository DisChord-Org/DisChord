import { giveRole, removeRole, deleteRole } from './lib/moderation.js';

import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'guildMemberAdd' },
    async run(miembro, cliente) {
        const ctx = { cliente };
        await giveRole(ctx, miembro, '123', miembro.guildId, 'bienvenida');
        await removeRole(ctx, miembro, '456', '789', 'bienvenida');
        await deleteRole(ctx, '456', miembro.guildId, 'limpieza');
    },
});
