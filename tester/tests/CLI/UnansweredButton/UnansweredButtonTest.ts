import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Test } from "../../../Test";
import { Program } from "../../../../src/cli/Program";

/**
 * @class UnansweredButtonTest
 * @description Checks a whole project: a button or a modal nobody answers is an error, one a component or `evento interaccion` answers is not.
 */
export class UnansweredButtonTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Unanswered Button - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to reject a button or a modal that nothing answers';

    private static readonly Bot = 'encender bot {\n    token "x"\n    prefijo "/"\n    intenciones ["Servidores"]\n}\n';
    private static readonly Panel = 'nuevo boton Abrir {\n    etiqueta "a"\n    estilo "azul"\n}\n\nnuevo comando panel {\n    descripcion "d"\n\n    enviar mensaje {\n        boton Abrir\n    }\n}\n';

    /**
     * @override
     */
    protected override async run (): Promise<void> {
        const base = { 'index.chord': UnansweredButtonTest.Bot, 'comandos/panel.chord': UnansweredButtonTest.Panel };

        await this.expect(base, "Nadie responde al botón con id 'abrir'");
        await this.expect({
            ...base,
            'componentes/abrir.chord': 'nuevo componente boton Abrir {\n    consola.imprimir(1)\n}\n',
            'componentes/otro.chord': 'nuevo componente boton Otro {\n    id "abrir"\n}\n'
        }, "Hay dos 'componente boton' con el id 'abrir'");
        await this.expect({ ...base, 'componentes/abrir.chord': 'nuevo componente boton Abrir {\n    consola.imprimir(1)\n}\n' });
        await this.expect({ ...base, 'eventos/interaccion.chord': 'nuevo evento interaccion {\n    consola.imprimir(1)\n}\n' });
        await this.expect({
            ...base,
            'componentes/abrir.chord': 'nuevo modal Motivo {\n    titulo "t"\n    campos {\n        a {\n            etiqueta "a"\n        }\n    }\n}\n\nnuevo componente boton Abrir {\n    mostrar modal Motivo\n}\n'
        }, "Nadie responde al modal con id 'motivo'");
    }

    /** Checks a project made of these files, and that it fails with `error`, or not at all without one. */
    private async expect (files: Record<string, string>, error?: string): Promise<void> {
        const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-buttons-'));
        const printed: string[] = [];
        const original = console.log;
        const previousExitCode = process.exitCode;

        try {
            fs.writeFileSync(path.join(root, 'package.json'), '{"type":"module"}');

            Object.entries(files).forEach(([ file, code ]) => {
                const target = path.join(root, 'src', file);
                fs.mkdirSync(path.dirname(target), { recursive: true });
                fs.writeFileSync(target, code);
            });

            console.log = (...args: unknown[]) => { printed.push(args.join(' ')); };
            await new Program().parse([ 'node', 'dischord', root, '--check', '--json' ]);
        } finally {
            console.log = original;
            process.exitCode = previousExitCode;
            fs.rmSync(root, { recursive: true, force: true });
        }

        const document: { ok: boolean; diagnostics: { message: string }[] } = JSON.parse(printed[0]);
        const messages = document.diagnostics.map(diagnostic => diagnostic.message).join(' | ');

        if (error === undefined && !document.ok) throw new Error(`Expected no error, got: ${messages}`);
        if (error !== undefined && !messages.includes(error)) throw new Error(`Expected '${error}', got: ${messages || 'nothing'}`);
    }
}
