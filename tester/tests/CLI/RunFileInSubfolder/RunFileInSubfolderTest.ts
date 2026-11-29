import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { Test } from "../../../Test";

/**
 * @class RunFileInSubfolderTest
 * @description Validates that compiling one file of a subfolder of `src/` without `--no-run` runs the file it wrote (`dist/<subfolder>/<name>.js`), not a `dist/<name>.js` that does not exist.
 */
export class RunFileInSubfolderTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Run File In Subfolder - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to run the output of a file in a subfolder of src from the path it was written to';

    /**
     * Not a comparison with a snapshot: it runs the CLI as a process and reads what the compiled file prints.
     * @override
     */
    protected override async run (): Promise<void> {
        const root = path.resolve(__dirname, '../../../..');
        const project = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-run-subfolder-'));
        const folder = path.join(project, 'src', 'utilidades');
        const file = path.join(folder, 'hola.chord');

        fs.mkdirSync(folder, { recursive: true });
        fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({ name: 'run-subfolder', type: 'module' }));
        fs.writeFileSync(file, 'consola.imprimir("hola desde la subcarpeta")\n');

        try {
            const result = spawnSync(
                process.execPath,
                [ '--import', 'tsx', path.join(root, 'src/index.ts'), file ],
                { cwd: root, encoding: 'utf-8' }
            );
            const output = `${result.stdout}${result.stderr}`;

            if (result.status !== 0) throw new Error(`The exit code should be 0, got ${result.status}: ${output}`);
            if (!output.includes('hola desde la subcarpeta')) throw new Error(`The compiled file was not run: ${output}`);
            if (!fs.existsSync(path.join(project, 'dist', 'utilidades', 'hola.js'))) throw new Error('The output should be under dist/utilidades/');
        } finally {
            fs.rmSync(project, { recursive: true, force: true });
        }
    }
}
