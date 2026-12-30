import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Test } from "../../../Test";
import { runtimeHelpersModule } from "../../../../src/chord/corelib";

type NumeroFormatHelpers = {
    chordFormatearNumero: (value: number) => number;
    chordFormatearConPuntos: (value: unknown) => string;
};

/**
 * @class NumeroFormatRuntimeTest
 * @description Runs `Numero.formatear` and `Numero.formatearConPuntos`: they round to two decimals and format with Spanish thousands dots, and the dotted text is empty for an empty or non-numeric value.
 */
export class NumeroFormatRuntimeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Numero Format Runtime - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to round to two decimals and format numbers with Spanish thousands dots';

    /**
     * Not a comparison with a snapshot: it executes the runtime helpers.
     * @override
     */
    protected override async run (): Promise<void> {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-numero-format-'));

        try {
            const file = path.join(directory, 'runtimeHelpers.mjs');
            fs.writeFileSync(file, runtimeHelpersModule.content);
            const { chordFormatearNumero, chordFormatearConPuntos } = await import(pathToFileURL(file).href) as NumeroFormatHelpers;

            const rounded: [number, number][] = [
                [1234.567, 1234.57],
                [1.2, 1.2],
                [-1234.567, -1234.57]
            ];

            for (const [ input, expected ] of rounded) {
                const actual = chordFormatearNumero(input);
                if (actual !== expected) throw new Error(`formatear(${input}) gave ${actual}, expected ${expected}`);
            }

            const formatted: [unknown, string][] = [
                [12345.567, '12.345,57'],
                [12345.5, '12.345,5'],
                ['12345.5', '12.345,5'],
                [1234, '1234'],
                [-12345.5, '-12.345,5'],
                ['', ''],
                ['no', ''],
                [NaN, ''],
                [null, ''],
                [undefined, '']
            ];

            for (const [ input, expected ] of formatted) {
                const actual = chordFormatearConPuntos(input);
                if (actual !== expected) throw new Error(`formatearConPuntos(${JSON.stringify(input)}) gave ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
            }
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    }
}
