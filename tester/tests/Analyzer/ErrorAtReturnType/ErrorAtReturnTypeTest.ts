import { Test } from "../../../Test";
import { BaseChordError } from "../../../../src/errors/BaseChordError";

/**
 * @class ErrorAtReturnTypeTest
 * @description Validates that a return type that is a list of 'nada' is reported at the line of its function, not at its closing brace.
 */
export class ErrorAtReturnTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Error At Return Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to report a list of 'nada' as a return type at the function, not at its closing brace";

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
        if (!thrown.message.includes("no puede ser el tipo de los elementos de una lista")) throw new Error(`Unexpected message: ${thrown.message}`);

        const { line, column } = thrown.location ?? { line: -1, column: -1 };
        if (line !== 2 || column !== 1) throw new Error(`The error should point at 2:1, the function, and points at ${line}:${column}`);
    }
}
