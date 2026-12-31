import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Test } from "../../../Test";
import { clientExtensionsModule } from "../../../../src/dischord/corelib/extensions/clientExtensions";

type Query = { limit: number; after?: string };

/**
 * @class ClientServersRuntimeTest
 * @description Runs `cliente.servidores`: it asks Discord for every page of the guilds of the bot and gives each one's id and name.
 */
export class ClientServersRuntimeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Client Servers Runtime - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to read every page of the guilds without sending an undefined cursor';

    /**
     * Not a comparison with a snapshot: it executes the runtime module over a stand-in of Seyfert's client.
     * @override
     */
    protected override async run (): Promise<void> {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-client-servers-'));

        try {
            const file = path.join(directory, 'clientExtensions.mjs');
            fs.writeFileSync(file, clientExtensionsModule.content.replace("import { Client } from 'seyfert';", 'export class Client {}'));
            const { Client } = await import(pathToFileURL(file).href) as { Client: new () => any };

            const guilds = Array.from({ length: 450 }, (_, index) => ({ id: String(index), name: `server ${index}` }));
            const queries: Query[] = [];
            const client = new Client();

            client.proxy = { users: () => ({ guilds: { get: async ({ query }: { query: Query }) => {
                queries.push(query);
                const start = query.after === undefined ? 0 : Number(query.after) + 1;
                return guilds.slice(start, start + query.limit);
            } } }) };

            const servers = await client.servidores();

            if (servers.length !== 450) throw new Error(`servidores() gave ${servers.length} servers, expected 450`);
            if (JSON.stringify(servers[449]) !== JSON.stringify({ id: '449', nombre: 'server 449' })) throw new Error(`The last server is ${JSON.stringify(servers[449])}`);

            const expected: Query[] = [ { limit: 200 }, { limit: 200, after: '199' }, { limit: 200, after: '399' } ];
            if (JSON.stringify(queries) !== JSON.stringify(expected) || 'after' in queries[0]) throw new Error(`Unexpected queries: ${JSON.stringify(queries)}`);
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    }
}
