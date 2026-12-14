/**
 * The JavaScript source of the `handlePayload` option `encender bot` gives the client, so that a server
 * coming back from an outage does not run `invitado`.
 *
 * Discord sends a `GUILD_CREATE` both when the bot joins a server and when a server it is in comes back
 * after going down, and nothing in the packet tells the two apart; by the time an event runs, Seyfert has
 * already marked the server available in its cache. So the client remembers the servers it sees going down
 * (a `GUILD_DELETE` with `unavailable`, also one of the identify, `RAW_GUILD_DELETE`) before Seyfert handles
 * the packet, and gives the `GUILD_CREATE` that brings one back the name Seyfert gives the servers of an
 * identify, `RAW_GUILD_CREATE`: the cache takes it the same way and no `guildCreate` runs. A server that is
 * removed (a `GUILD_DELETE` without `unavailable`) or that comes back within an identify is forgotten, so a
 * later invitation to it runs `invitado` again. It lives in the client, not in `invitado`, because it has
 * to see every `GUILD_DELETE`, also in a bot without `expulsado`.
 */
export class GuildOutageRuntime {
    /**
     * @returns {string} The value of the `handlePayload` option, an expression.
     */
    public static renderHandlePayload (): string {
        return `(() => {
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
        })()`;
    }
}
