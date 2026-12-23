import { Test } from "../../../Test";
import { File } from "../../../../src/utils/File";

/**
 * @class StartBotImportedTokenTest
 * @description Pins that the token goes to `client.start()` in the compiled file and never into
 * `seyfert.config.mjs`, a file at the project root. The config is not part of the compiled file,
 * so it is compared with its own `expected.seyfert.config.mjs`, created on the first run.
 */
export class StartBotImportedTokenTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Start Bot Imported Token - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to hand the token to client.start() and keep it out of seyfert.config.mjs";

    /**
     * Checks the start call of the compiled file and compares the generated Seyfert config.
     * @override
     */
    protected override async run (): Promise<void> {
        const { output } = await this.compile();

        if (!output.includes('.start({ token: await (TOKEN) })')) throw new Error(`The token is not handed to start():\n${output}`);

        const extraFiles = this.compiledExtraFiles;
        const configPath = [ ...extraFiles.keys() ].find(file => file.endsWith('seyfert.config.mjs'));

        if (!configPath) throw new Error('seyfert.config.mjs was not generated');

        const actual = this.normalize(extraFiles.get(configPath)!);
        const expectedPath = this.fixture.resolve('expected.seyfert.config.mjs');

        if (!this.fixture.hasFile('expected.seyfert.config.mjs')) {
            File.write(expectedPath, actual + '\n');
            console.log(`[SNAPSHOT UPDATED] ${expectedPath}`);
            return;
        }

        const expected = this.normalize(this.fixture.file('expected.seyfert.config.mjs').read());

        if (actual !== expected) throw new Error(`seyfert.config.mjs differs.\n--- EXPECTED ---\n${expected}\n--- ACTUAL ---\n${actual}`);
    }

    private normalize (content: string): string {
        return content.replace(/\r\n/g, '\n').split('\n').map(line => line.trim()).filter(line => line !== '').join('\n');
    }
}
