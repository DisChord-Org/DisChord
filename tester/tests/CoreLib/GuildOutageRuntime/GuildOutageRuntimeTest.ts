import { Test } from "../../../Test";
import { GuildOutageRuntime } from "../../../../src/dischord/corelib/runtime/GuildOutageRuntime";

/**
 * @class GuildOutageRuntimeTest
 * @description Runs the `handlePayload` option `encender bot` gives the client over sequences of gateway
 * packets as a shard passes them (the ones of an identify already named `RAW_*`), since `seyfert` is not
 * installed in this repository. The `GUILD_CREATE` of a server coming back from an outage has to become a
 * `RAW_GUILD_CREATE`, which Seyfert caches without running `guildCreate`; an invitation has to stay as it is.
 */
export class GuildOutageRuntimeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Guild Outage Runtime - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to keep invitado from running when a server comes back from an outage';

    /**
     * Not a comparison with a snapshot: it executes the option.
     * @override
     */
    protected override async run (): Promise<void> {
        this.expect('an invitation', this.feed([ [ 'GUILD_CREATE', '1' ] ]), [ 'GUILD_CREATE' ]);
        this.expect('a server back from an outage', this.feed([ [ 'GUILD_DELETE', '1', true ], [ 'GUILD_CREATE', '1' ] ]), [ 'GUILD_DELETE', 'RAW_GUILD_CREATE' ]);
        this.expect('another server back from an outage', this.feed([ [ 'GUILD_DELETE', '1', true ], [ 'GUILD_CREATE', '2' ] ]), [ 'GUILD_DELETE', 'GUILD_CREATE' ]);
        this.expect('a server down at the identify, back later',
            this.feed([ [ 'RAW_GUILD_DELETE', '1', true ], [ 'GUILD_CREATE', '1' ] ]), [ 'RAW_GUILD_DELETE', 'RAW_GUILD_CREATE' ]);
        this.expect('a server back twice is forgotten after the first',
            this.feed([ [ 'GUILD_DELETE', '1', true ], [ 'GUILD_CREATE', '1' ], [ 'GUILD_DELETE', '1' ], [ 'GUILD_CREATE', '1' ] ]),
            [ 'GUILD_DELETE', 'RAW_GUILD_CREATE', 'GUILD_DELETE', 'GUILD_CREATE' ]);
        this.expect('a server back within an identify, then invited again after a removal',
            this.feed([ [ 'GUILD_DELETE', '1', true ], [ 'RAW_GUILD_CREATE', '1' ], [ 'GUILD_DELETE', '1' ], [ 'GUILD_CREATE', '1' ] ]),
            [ 'GUILD_DELETE', 'RAW_GUILD_CREATE', 'GUILD_DELETE', 'GUILD_CREATE' ]);
        this.expect('a server left while it was down, then invited again',
            this.feed([ [ 'GUILD_DELETE', '1', true ], [ 'GUILD_DELETE', '1' ], [ 'GUILD_CREATE', '1' ] ]), [ 'GUILD_DELETE', 'GUILD_DELETE', 'GUILD_CREATE' ]);
        this.expect('packets without a server', this.feed([ [ 'READY' ], [ 'GUILDS_READY' ] ]), [ 'READY', 'GUILDS_READY' ]);
    }

    /**
     * @param {Array<[string, string?, boolean?]>} packets - Each packet as its name, the id of its server and whether it says `unavailable`.
     * @returns {string[]} The names the packets have after going through one `handlePayload`, in order.
     */
    private feed (packets: Array<[ string, string?, boolean? ]>): string[] {
        const handlePayload = new Function(`return ${GuildOutageRuntime.renderHandlePayload()};`)();

        return packets.map(([ t, id, unavailable ]) => {
            const packet = { op: 0, t, d: id === undefined ? undefined : { id, ...(unavailable ? { unavailable: true } : {}) } };
            handlePayload(0, packet);

            return packet.t;
        });
    }

    private expect (label: string, actual: unknown, expected: unknown): void {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
}
