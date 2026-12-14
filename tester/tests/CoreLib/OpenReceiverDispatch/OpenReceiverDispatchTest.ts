import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { Test } from "../../../Test";
import { FileCompiler } from "../../../../src/cli/commands/FileCompiler";
import { FileSystem } from "../../../../src/utils/FileSystem";
import { File } from "../../../../src/utils/File";

/**
 * @class OpenReceiverDispatchTest
 * @description Compiles two files and a JavaScript library and runs the result: on a receiver whose type is
 * unknown, its own member of the written name (a class of another file, a plain object, a library) wins over the
 * JavaScript one the name stands for, and arrays, texts, maps, sets and dates keep working.
 */
export class OpenReceiverDispatchTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Open Receiver Dispatch - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to prefer the own member of a receiver of unknown type when the program runs';

    private static readonly expected: readonly string[] = [
        'claves propias de x', 'partir propio ,', 'unir propio -', 'dia propio', 'tiene propio a', 'agregar propio a', '3', '4', 'valores estaticos',
        ';',
        'cadena propia +', 'claves de la libreria',
        '1-2-3', '4+6', '3', 'verdadero', '4', '4',
        'a-b', 'c/d', '3', 'verdadero',
        '0', '1', 'verdadero', 'k',
        '1', 'verdadero',
        '15', 'tiene de Cache z',
        '7',
        '1;2', 'obtenido a', 'de un mapa',
        'claves propias de x y partir propio ;', 'verdadero',
        "El valor no tiene ningún método 'claves'"
    ];

    /**
     * Not a comparison with a snapshot: it runs the compiled program.
     * @override
     */
    protected override async run (): Promise<void> {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-open-receiver-'));

        try {
            const source = path.join(directory, 'src');
            const dist = path.join(directory, 'dist');
            fs.mkdirSync(source);
            fs.mkdirSync(dist);
            fs.writeFileSync(path.join(directory, 'package.json'), JSON.stringify({ type: 'module' }));

            const files = [ 'tabla.chord', 'main.chord' ];
            [ ...files, 'libreria.js' ].forEach(file => fs.writeFileSync(path.join(source, file), this.fixture.file(file).read()));
            fs.writeFileSync(path.join(dist, 'libreria.js'), this.fixture.file('libreria.js').read());

            files.forEach(file => this.compileInto(path.join(source, file), dist));

            const printed = execFileSync(process.execPath, [ path.join(dist, 'main.js') ], { encoding: 'utf-8', stdio: 'pipe' }).trim().split('\n');
            const expected = OpenReceiverDispatchTest.expected;

            if (printed.join('\n') !== expected.join('\n')) throw new Error(`The program printed:\n${printed.join('\n')}\nbut had to print:\n${expected.join('\n')}`);
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    }

    private compileInto (file: string, dist: string): void {
        const config = FileSystem.configure(file);
        const { output, extraFiles } = new FileCompiler({ run: false, depth: 1 }).compile(File.of(file), config, config.distDir);

        fs.writeFileSync(path.join(dist, path.basename(file, '.chord') + '.js'), output);

        extraFiles.forEach((content, target) => {
            fs.mkdirSync(path.dirname(target), { recursive: true });
            fs.writeFileSync(target, content);
        });
    }
}
