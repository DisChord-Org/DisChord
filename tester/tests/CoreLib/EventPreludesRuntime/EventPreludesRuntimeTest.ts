import { FileSystem } from "../../../../src/utils/FileSystem";
import { FileCompiler } from "../../../../src/cli/commands/FileCompiler";
import { Test } from "../../../Test";

/**
 * @class EventPreludesRuntimeTest
 * @description Compiles events whose handler prepares what Seyfert passes before running the program
 * (`rolBorrado`, `mensajeBorrado`, `expulsado`) and runs the generated handler with the shapes Seyfert
 * gives, since `seyfert` is not installed in this repository: a role or a message that is not cached
 * comes as a plain object of ids, and a server that only went down comes as the cached one.
 */
export class EventPreludesRuntimeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Event Preludes Runtime - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to give the ids of a role or a message that is not cached and skip a server that only went down';

    /**
     * Not a comparison with a snapshot: it executes the generated handlers.
     * @override
     */
    protected override async run (): Promise<void> {
        const roleDeleted = this.handler('rolBorrado.chord');
        this.expect('a role deleted that is not cached', await roleDeleted({ guildId: '1', roleId: '40' }, {}), [ [ '40', '1', '1' ] ]);
        this.expect('a role deleted that is cached', await roleDeleted({ id: '40', guildId: '1', name: 'r' }, {}), [ [ '40', '1', '1' ] ]);

        const messageDeleted = this.handler('mensajeBorrado.chord');
        this.expect('a message deleted that is not cached', await messageDeleted({ id: '60', channelId: '700', guildId: '1' }, {}), [ [ '60', '700', '1' ] ]);
        this.expect('a message deleted that is cached',
            await messageDeleted({ id: '60', channelId: '700', guildId: '1', author: { username: 'ana' } }, {}), [ [ '60', '700', '1' ], [ 'ana' ] ]);

        const kicked = this.handler('expulsado.chord');
        const client = (cached: Record<string, unknown>) => ({ cache: { guilds: { raw: async (id: string) => cached[id] } } });
        this.expect('a cached server that went down', await kicked({ id: '1', unavailable: false }, client({ 1: { unavailable: true } })), []);
        this.expect('a server that is not cached and went down', await kicked({ id: '1', unavailable: true }, client({})), []);
        this.expect('a server the bot was removed from', await kicked({ id: '1', unavailable: false }, client({})), [ [ '1' ] ]);
        this.expect('a server the bot was removed from, without a cache of servers', await kicked({ id: '1' }, { cache: {} }), [ [ '1' ] ]);
    }

    /**
     * Compiles a fixture of this test and turns its `export default createEvent({...})` into a function that
     * runs the handler and gives back what it printed, one array of arguments per `consola.imprimir`.
     */
    private handler (fileName: string): (first: unknown, client: unknown) => Promise<unknown[][]> {
        const config = FileSystem.configure(this.fixturePath);
        const { output } = new FileCompiler({ run: false, depth: 1 }).compileWithTree(this.fixture.file(fileName), config, config.distDir);

        const body = output
            .split('\n')
            .filter(line => !line.trimStart().startsWith('import '))
            .join('\n')
            .replace('export default createEvent(', 'return (');

        return async (first, client) => {
            const printed: unknown[][] = [];
            const event = new Function('console', body)({ log: (...args: unknown[]) => printed.push(args) });
            await event.run(first, client);

            return printed;
        };
    }

    private expect (label: string, actual: unknown, expected: unknown): void {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
}
