import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { Test } from "../../../Test";

/**
 * @class MissingIntentsWarningTest
 * @description Validates the warning of an event (or of the prefix commands) the bot will not receive because `encender bot`
 * does not ask for its Gateway Intent: it is a diagnostic of severity `warning` that leaves `ok` true and the exit code at 0
 * (`AVISO` on stderr without `--json`), and it is only given when the files compiled are the whole bot: with exactly one
 * `encender bot`, and never for a file checked alone.
 */
export class MissingIntentsWarningTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Missing Intents Warning - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to warn about an event whose intent is not asked for, without failing the compilation';

    /**
     * Not a comparison with a snapshot: it runs the CLI as a process over projects of its own and reads its output.
     * @override
     */
    protected override async run (): Promise<void> {
        const root = path.resolve(__dirname, '../../../..');
        const event = 'evento mensajeCreado {\n\n    consola.escribir(mensaje.contenido)\n}\n';
        const bot = (properties: string) => `encender bot {\n    prefijo "/"\n    token "t"\n${properties}}\n`;

        /** Compiles a project made of `files` (paths under `src/`) with `--check` over `target` (`src` by default). */
        const compile = (files: Record<string, string>, target: string = 'src', json: boolean = true) => {
            const project = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-intents-'));

            fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({ name: 'intents', type: 'module' }));

            Object.entries(files).forEach(([ file, content ]) => {
                fs.mkdirSync(path.dirname(path.join(project, 'src', file)), { recursive: true });
                fs.writeFileSync(path.join(project, 'src', file), content);
            });

            try {
                const result = spawnSync(
                    process.execPath,
                    [ '--import', 'tsx', path.join(root, 'src/index.ts'), path.join(project, target), '--check', ...(json ? [ '--json' ] : []) ],
                    { cwd: root, encoding: 'utf-8' }
                );

                return { status: result.status, stdout: String(result.stdout), stderr: String(result.stderr) };
            } finally {
                fs.rmSync(project, { recursive: true, force: true });
            }
        };

        const warningsOf = (files: Record<string, string>, target?: string) => {
            const result = compile(files, target);
            const document = JSON.parse(result.stdout);
            const warnings = (document.diagnostics ?? []).filter((diagnostic: { severity: string }) => diagnostic.severity === 'warning');

            return { ...result, document, warnings };
        };

        // an event whose intents are not asked for: two warnings (the event, and the content of its messages), ok and exit 0
        const missing = warningsOf({ 'index.chord': bot(''), 'eventos/mensaje.chord': event });
        const messages = missing.warnings.map((warning: { message: string }) => warning.message);

        if (missing.status !== 0 || missing.document.ok !== true) throw new Error(`A warning must not fail the compilation, got (${missing.status}): ${missing.stdout}`);
        if (missing.warnings.length !== 2) throw new Error(`Expected two warnings, got: ${missing.stdout}`);
        if (!messages[0].includes("El evento 'mensajeCreado' no llegará: 'encender bot' (src/index.chord) no pide 'MensajesDelServidor' ni 'MensajesDirectos'.")) throw new Error(`Unexpected warning: ${messages[0]}`);
        if (!messages[1].includes("'ContenidoDelMensaje'") || !messages[1].includes('portal de Discord')) throw new Error(`Unexpected warning of the content: ${messages[1]}`);
        if (!String(missing.warnings[0].file).endsWith(path.join('eventos', 'mensaje.chord')) || missing.warnings[0].line !== 1) throw new Error(`The warning should be at the event: ${JSON.stringify(missing.warnings[0])}`);

        // the same without --json: on stderr, exit 0
        const plain = compile({ 'index.chord': bot(''), 'eventos/mensaje.chord': event }, 'src', false);

        if (plain.status !== 0 || !plain.stderr.includes("AVISO [src/eventos/mensaje.chord:1:1] El evento 'mensajeCreado' no llegará")) throw new Error(`Expected the warning on stderr, got (${plain.status}): ${plain.stderr}`);

        // with the intents it needs, nothing to say
        const asked = warningsOf({ 'index.chord': bot('    intenciones [ "MensajesDelServidor", "ContenidoDelMensaje" ]\n'), 'eventos/mensaje.chord': event });

        if (asked.status !== 0 || asked.warnings.length !== 0) throw new Error(`No warning expected with the intents asked for, got: ${asked.stdout}`);

        // `intenciones` that is not a literal list is an error of its own, and no warning is added to it
        const variable = warningsOf({ 'index.chord': `var lista es [ "MensajesDelServidor" ]\n${bot('    intenciones lista\n')}`, 'eventos/mensaje.chord': event });

        if (variable.document.ok !== false || variable.warnings.length !== 0) throw new Error(`Expected the error of 'intenciones' and no warning, got: ${variable.stdout}`);

        // the event file checked alone is not the whole bot
        const alone = warningsOf({ 'index.chord': bot(''), 'eventos/mensaje.chord': event }, 'src/eventos/mensaje.chord');

        if (alone.status !== 0 || alone.warnings.length !== 0) throw new Error(`No warning expected for a file checked alone, got: ${alone.stdout}`);

        // two `encender bot`: which one starts the bot is not known
        const twoBots = warningsOf({ 'index.chord': bot(''), 'otro.chord': bot(''), 'eventos/mensaje.chord': event });

        if (twoBots.status !== 0 || twoBots.warnings.length !== 0) throw new Error(`No warning expected with two 'encender bot', got: ${twoBots.stdout}`);

        // a command run with a prefix: the warnings are at the prefix of `encender bot`
        const command = 'comando hola {\n    descripcion "Saluda"\n\n    consola.escribir("hola")\n}\n';
        const prefixed = warningsOf({ 'index.chord': 'encender bot {\n    prefijo "!"\n    token "t"\n}\n', 'comandos/hola.chord': command });

        if (prefixed.warnings.length !== 2 || prefixed.warnings.some((warning: { file: string; line: number }) => !warning.file.endsWith('index.chord') || warning.line !== 2)) {
            throw new Error(`Expected two warnings at the prefix, got: ${prefixed.stdout}`);
        }
    }
}
