import { Test } from "../../../Test";
import { BaseChordError } from "../../../../src/errors/BaseChordError";

/**
 * @class ErrorAtMissingDescriptionTest
 * @description Validates that a command without 'descripcion' is reported at the block that lacks it, not at its closing brace.
 */
export class ErrorAtMissingDescriptionTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Error At Missing Description - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to report a command without 'descripcion' at its block, not at its closing brace";

    /**
     * Not a comparison with a snapshot: it compiles and reads the error, since where it points matters.
     * @override
     */
    protected override async run (): Promise<void> {
        let thrown: unknown;

        try {
            await this.compile();
        } catch (error) {
            thrown = error;
        }

        if (!(thrown instanceof BaseChordError)) throw new Error(`Expected an error of the compiler, got: ${String(thrown)}`);
        if (!thrown.message.includes("Se requiere descripción para el comando")) throw new Error(`Unexpected message: ${thrown.message}`);

        const { line, column } = thrown.location ?? { line: -1, column: -1 };
        if (line !== 2 || column !== 22) throw new Error(`The error should point at 2:22, its block, and points at ${line}:${column}`);
    }
}
