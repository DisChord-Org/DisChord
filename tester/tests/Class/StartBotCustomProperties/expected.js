import './lib/clientExtensions.js';
import './lib/embedExtensions.js';
import './lib/messageExtensions.js';
import './lib/memberExtensions.js';
import './lib/userExtensions.js';
async function cargarDatos() {
    return 5;
}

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

client['version'] = '1.0';
client['contador'] = 0;
client['cargado'] = await cargarDatos();

client.start({ token: 't' }).then(async () => {});

process.on('unhandledRejection', async (err) => {
    console.error(err);
});
