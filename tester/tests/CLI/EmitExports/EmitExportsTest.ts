import path from "node:path";

import { Test } from "../../../Test";
import { Program } from "../../../../src/cli/Program";

interface Exported {
    kind: string;
    name: string;
    params?: { name: string; type?: string }[];
    returns?: string;
    type?: string;
    async?: boolean;
    static?: boolean;
    start?: { line: number; column: number };
    members?: Exported[];
}

/**
 * @class EmitExportsTest
 * @description Validates what `--emit exports` prints: every name a file exports with its kind, where it is written and its signature.
 */
export class EmitExportsTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Emit Exports - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to emit the names a file exports with their signatures';

    /**
     * @override
     */
    protected override async run (): Promise<void> {
        const document = await this.emit(path.join(this.fixturePath, 'mod.chord'));
        const exported: Exported[] = document.exports ?? [];

        this.expect(exported.map(entry => `${entry.kind}:${entry.name}`), [ 'function:cargar', 'variable:limite', 'class:Persona', 'import:x' ], 'the exported names');

        const [ cargar, limite, persona ] = exported;
        this.expect([ cargar.params, cargar.returns, cargar.async, cargar.start?.line ], [ [ { name: 'ruta', type: 'texto' }, { name: 'veces' } ], 'texto', true, 4 ], 'the function');
        this.expect(limite.type, 'numero', 'the type of the variable');
        this.expect(persona.members?.map(member => `${member.kind}:${member.name}:${!!member.static}`), [ 'constructor:Persona:false', 'method:crear:true' ], 'the members of the class');

        const script = await this.emit(path.join(this.fixturePath, 'EmitExportsTest.ts'));
        if (script.ok) throw new Error('A file that is not .chord has to be refused, not answered with an empty list');
    }

    private async emit (target: string): Promise<{ ok: boolean; exports?: Exported[] }> {
        const printed: string[] = [];
        const original = console.log;
        const previousExitCode = process.exitCode;

        console.log = (...args: unknown[]) => { printed.push(args.join(' ')); };

        try {
            await new Program().parse([ 'node', 'dischord', target, '--emit', 'exports' ]);
        } finally {
            console.log = original;
            process.exitCode = previousExitCode;
        }

        return JSON.parse(printed[0]);
    }

    private expect (actual: unknown, expected: unknown, label: string): void {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
}
