import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { Test } from "../../../Test";

/**
 * @class RunRutaRoundTripTest
 * @description Validates that `Ruta` gives, when the compiled program runs, what the path module of Node gives for the same input.
 */
export class RunRutaRoundTripTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Run Ruta Round Trip - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to give the same paths as the path module of Node when the program runs';

    private static readonly Source = [
        'consola.imprimir(Ruta.unir("datos", "notas", "a.txt"))',
        'consola.imprimir(Ruta.nombre("datos/notas/a.txt"))',
        'consola.imprimir(Ruta.nombreBase("datos/notas/a.txt"))',
        'consola.imprimir(Ruta.extension("datos/notas/a.txt"))',
        'consola.imprimir(Ruta.extension("datos/notas"))',
        'consola.imprimir(Ruta.directorio("datos/notas/a.txt"))',
        'consola.imprimir(Ruta.normalizar("datos/../datos//a.txt"))',
        'consola.imprimir(Ruta.absoluta("a.txt"))',
        'consola.imprimir(Ruta.esAbsoluta("a.txt"))',
        'consola.imprimir(Ruta.esAbsoluta(Ruta.absoluta("a.txt")))',
        ''
    ].join('\n');

    /**
     * Not a comparison with a snapshot: it runs the CLI as a process and reads what the program prints.
     * @override
     */
    protected override async run (): Promise<void> {
        const root = path.resolve(__dirname, '../../../..');
        const project = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-ruta-')));

        fs.mkdirSync(path.join(project, 'src'), { recursive: true });
        fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({ name: 'ruta', type: 'module' }));
        fs.writeFileSync(path.join(project, 'src', 'index.chord'), RunRutaRoundTripTest.Source);

        try {
            const result = spawnSync(
                process.execPath,
                [ '--import', 'tsx', path.join(root, 'src/index.ts'), path.join(project, 'src') ],
                { cwd: root, encoding: 'utf-8' }
            );
            const all = String(result.stdout).split('\n');
            const lines = all.slice(all.findIndex(line => line.startsWith('Ejecutando')) + 2, -1);
            const file = 'datos/notas/a.txt';
            const expected = [
                path.join('datos', 'notas', 'a.txt'), path.basename(file), 'a', '.txt', '',
                path.dirname(file), path.normalize('datos/../datos//a.txt'),
                path.join(project, 'a.txt'), 'falso', 'verdadero'
            ];

            if (result.status !== 0) throw new Error(`The exit code should be 0, got ${result.status}: ${result.stdout}${result.stderr}`);
            if (JSON.stringify(lines) !== JSON.stringify(expected)) throw new Error(`Unexpected output: ${JSON.stringify(lines)}, expected ${JSON.stringify(expected)}`);
        } finally {
            fs.rmSync(project, { recursive: true, force: true });
        }
    }
}
