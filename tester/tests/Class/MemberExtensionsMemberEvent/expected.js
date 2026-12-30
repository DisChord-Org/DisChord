import './lib/memberExtensions.js';

import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'guildMemberAdd' },
    async run(miembro, cliente) {
        const ctx = { cliente };
        let roles = miembro._roles;
        let tiene = miembro.tieneRol('123456789012345678');
        let inicio = miembro.premiumDesde;
        let impulsor = miembro.esImpulsor;
    },
});
