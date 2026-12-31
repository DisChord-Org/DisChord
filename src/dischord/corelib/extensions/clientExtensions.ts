import { ExtensionModules } from "./ExtensionModules";
import { SharedModule } from "../../../chord/model/SharedModule";

/**
 * The methods the language adds to the injected `cliente`, under the name they are called with.
 * @type {Readonly<Record<string, string>>}
 */
export const clientMethodNames: Readonly<Record<string, string>> = { servidores: 'servidores' };

/**
 * A shared module: its `path`, relative to the project's `dist` directory, where `CompileCommand` writes it,
 * and its `content`.
 *
 * Raw JavaScript string content for the shared runtime module that adds `servidores` to Seyfert's
 * `Client`. Discord gives the guilds of the bot in pages of 200, so it asks for every page. `cliente`
 * is injected, so no access to it brings the module in: the file with `encender bot` does, and the
 * patch is global to the process.
 * @type {SharedModule}
 */
export const clientExtensionsModule: SharedModule = ExtensionModules.create({
    path: 'lib/clientExtensions.js',
    targets: [ { className: 'Client', receiver: 'this' } ],
    mapName: 'clientAccessors',
    receiver: 'c',
    names: {},
    after: `    Object.defineProperty(Client.prototype, 'servidores', {
        async value() {
            const servers = [];
            let after;

            for (;;) {
                // Seyfert would send an \`after\` left undefined as that word
                const query = after === undefined ? { limit: 200 } : { limit: 200, after };
                const page = await this.proxy.users('@me').guilds.get({ query });
                servers.push(...page.map(guild => ({ id: guild.id, nombre: guild.name })));

                if (page.length < 200) return servers;
                after = page[page.length - 1].id;
            }
        },
        configurable: true,
        writable: true
    });`
});
