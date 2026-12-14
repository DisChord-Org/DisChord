import './lib/consoleRuntime.js';

import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'guildRoleDelete' },
    async run(rol, cliente) {
        const servidorId = rol.guildId;
        rol = 'roleId' in rol ? { id: rol.roleId, guildId: rol.guildId } : rol;
        const ctx = { cliente };
        console.log(rol.id, servidorId);
    },
});
