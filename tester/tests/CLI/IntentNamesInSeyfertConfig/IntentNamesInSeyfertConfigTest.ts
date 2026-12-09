import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Test } from "../../../Test";
import { Program } from "../../../../src/cli/Program";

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
     * Not a comparison with a snapshot: it compiles a project of its own in this process and reads the config it writes.
     * @override
     */
    protected override async run (): Promise<void> {
        const project = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-intent-names-'));
        const source = 'encender bot {\n    prefijo "/"\n    token "t"\n    intenciones [ "ConfiguracionDelAutomoderador", "EncuestasDelServidor" ]\n}\n';

        fs.mkdirSync(path.join(project, 'src'));
        fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({ name: 'intent-names', type: 'module' }));
        fs.writeFileSync(path.join(project, 'src', 'index.chord'), source);

        try {
            await this.compileProject(path.join(project, 'src'));

            const config = fs.readFileSync(path.join(project, 'seyfert.config.mjs'), 'utf-8');
            const intents = config.match(/intents:\s*\[([^\]]*)\]/)?.[1].split(',').map(intent => intent.trim().replace(/^["']|["']$/g, ''));

            if (intents?.join() !== 'AutoModerationConfiguration,GuildMessagePolls') {
                throw new Error(`The config should name 'AutoModerationConfiguration' and 'GuildMessagePolls':\n${config}`);
            }
        } finally {
            fs.rmSync(project, { recursive: true, force: true });
        }
    }

    /**
     * Compiles `target` with `--no-run` in this process, quiet, and restores the console and the exit code.
     * @private
     * @throws {Error} If the compilation fails.
     */
    private async compileProject (target: string): Promise<void> {
        const printed: string[] = [];
        const { log, error } = console;
        const previousExitCode = process.exitCode;

        console.log = (...parts: unknown[]) => { printed.push(parts.join(' ')); };
        console.error = (...parts: unknown[]) => { printed.push(parts.join(' ')); };
        process.exitCode = undefined;

        try {
            await new Program().parse([ 'node', 'dischord', target, '--no-run' ]);

            if (process.exitCode) throw new Error(`The project should compile, got (${process.exitCode}): ${printed.join('\n')}`);
        } finally {
            console.log = log;
            console.error = error;
            process.exitCode = previousExitCode;
        }
    }
}
