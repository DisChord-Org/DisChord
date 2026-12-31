import './lib/clientExtensions.js';
import './lib/embedExtensions.js';
import './lib/messageExtensions.js';
import './lib/memberExtensions.js';
import './lib/userExtensions.js';
import { chordIterable, chordLongitud } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';

import { Client } from 'seyfert';
const client = new Client({
    commands: {
        prefix: () => ['!'],
        reply: () => true,
    },
    handlePayload: (() => {
        // the servers seen going down, by id
        const unavailable = new Set();

        return (shardId, packet) => {
            const id = packet.d?.id;

            switch (packet.t) {
                case 'GUILD_DELETE':
                case 'RAW_GUILD_DELETE':
                    if (packet.d.unavailable) unavailable.add(id);
                    else unavailable.delete(id);
                    break;
                case 'RAW_GUILD_CREATE':
                    unavailable.delete(id);
                    break;
                case 'GUILD_CREATE':
                    // a server coming back is not an invitation
                    if (unavailable.delete(id)) packet.t = 'RAW_GUILD_CREATE';
                    break;
            }
        };
    })(),
});

client.setServices({
    cache: {
        disabledCache: { bans: true, emojis: true, stickers: true, roles: true, presences: true },
    },
});

client.start({ token: 'token' }).then(async () => {});

process.on('unhandledRejection', async (err) => {
    console.error(err);
});
import { createEvent, Embed, ActionRow, Button } from 'seyfert';

export default createEvent({
    data: { name: 'guildMemberAdd' },
    async run(miembro, cliente) {
        const ctx = { cliente };
        let servidores = await cliente.servidores();
        for (let servidor of chordIterable(servidores)) {
            console.log(servidor.nombre);
        }
    },
});
async function contarServidores(cli) {
    let lista = await cli.servidores();
    return chordLongitud(lista);
}
