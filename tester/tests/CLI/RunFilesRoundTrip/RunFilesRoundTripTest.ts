import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { Test } from "../../../Test";

/**
 * @class RunFilesRoundTripTest
 * @description Validates that `Archivo` and `Directorio` do what they document when the compiled program runs: write, append, read, list, and tell what exists.
 */
export class RunFilesRoundTripTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Run Files Round Trip - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to write, append, read and list files through Archivo and Directorio when the program runs';

    private static source (base: string): string {
        return [
        `var base es ${JSON.stringify(base)}`,
        'Directorio.crear(base)',
        'Archivo.escribir(base mas "/a.txt", "hola")',
        'Archivo.agregar(base mas "/a.txt", " mundo")',
        'consola.imprimir(Archivo.leer(base mas "/a.txt"))',
        'consola.imprimir(Archivo.existe(base mas "/a.txt"))',
        'consola.imprimir(Archivo.existe(base mas "/nada.txt"))',
        'consola.imprimir(Archivo.existe(base))',
        'consola.imprimir(Directorio.existe(base))',
        'consola.imprimir(Directorio.existe(base mas "/a.txt"))',
        'consola.imprimir(Directorio.listar(base).longitud)',
        ''
        ].join('\n');
    }

    /**
     * Not a comparison with a snapshot: it runs the CLI as a process and reads what the program prints.
     * @override
     */
    protected override async run (): Promise<void> {
        const root = path.resolve(__dirname, '../../../..');
        const project = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-files-'));

        fs.mkdirSync(path.join(project, 'src'), { recursive: true });
        fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({ name: 'files', type: 'module' }));
        fs.writeFileSync(path.join(project, 'src', 'index.chord'), RunFilesRoundTripTest.source(path.join(project, 'datos', 'notas')));

        try {
            const result = spawnSync(
                process.execPath,
                [ '--import', 'tsx', path.join(root, 'src/index.ts'), path.join(project, 'src') ],
                { cwd: root, encoding: 'utf-8' }
            );
            const lines = String(result.stdout).split('\n').slice(String(result.stdout).split('\n').findIndex(line => line.startsWith('Ejecutando')) + 1).filter(line => line !== '');
            const expected = [ 'hola mundo', 'verdadero', 'falso', 'falso', 'verdadero', 'falso', '1' ];

            if (result.status !== 0) throw new Error(`The exit code should be 0, got ${result.status}: ${result.stdout}${result.stderr}`);
            if (JSON.stringify(lines) !== JSON.stringify(expected)) throw new Error(`Unexpected output: ${JSON.stringify(lines)}`);
        } finally {
            fs.rmSync(project, { recursive: true, force: true });
        }
    }
}
