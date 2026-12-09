import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { Test } from "../../../Test";

/**
 * @class IntentNamesInSeyfertConfigTest
 * @description Validates that the two intents whose flag name was once wrong are written into `seyfert.config.mjs` with the
 * name of their flag in Seyfert's `GatewayIntentBits`: Seyfert ORs `GatewayIntentBits[name]`, so a name it does not know
 * (`AutoModeratorConfiguration`, `GuildPolls`) is lost without a word. Seyfert is not a dependency of the repository, so the
 * names are not compared with its enum: only these two are pinned, in the config a compile writes.
 */
export class IntentNamesInSeyfertConfigTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Intent Names In Seyfert Config - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to write each intent with the name of its flag in Seyfert's GatewayIntentBits";

    /**
     * Not a comparison with a snapshot: it compiles a project of its own and reads the config it writes.
     * @override
     */
    protected override async run (): Promise<void> {
        const root = path.resolve(__dirname, '../../../..');
        const project = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-intent-names-'));
        const source = 'encender bot {\n    prefijo "/"\n    token "t"\n    intenciones [ "ConfiguracionDelAutomoderador", "EncuestasDelServidor" ]\n}\n';

        fs.mkdirSync(path.join(project, 'src'));
        fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({ name: 'intent-names', type: 'module' }));
        fs.writeFileSync(path.join(project, 'src', 'index.chord'), source);

        try {
            const result = spawnSync(
                process.execPath,
                [ '--import', 'tsx', path.join(root, 'src/index.ts'), path.join(project, 'src'), '--no-run' ],
                { cwd: root, encoding: 'utf-8' }
            );

            if (result.status !== 0) throw new Error(`The project should compile, got (${result.status}): ${result.stderr}`);

            const config = fs.readFileSync(path.join(project, 'seyfert.config.mjs'), 'utf-8');
            const intents = config.match(/intents:\s*\[([^\]]*)\]/)?.[1].split(',').map(intent => intent.trim().replace(/^["']|["']$/g, ''));

            if (intents?.join() !== 'AutoModerationConfiguration,GuildMessagePolls') {
                throw new Error(`The config should name 'AutoModerationConfiguration' and 'GuildMessagePolls':\n${config}`);
            }
        } finally {
            fs.rmSync(project, { recursive: true, force: true });
        }
    }
}
