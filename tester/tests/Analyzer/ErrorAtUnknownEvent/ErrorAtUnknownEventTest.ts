import { Test } from "../../../Test";
import { BaseChordError } from "../../../../src/errors/BaseChordError";

/**
 * @class ErrorAtUnknownEventTest
 * @description Validates that an unknown event is reported where its declaration starts, not at its closing brace.
 */
export class ErrorAtUnknownEventTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Error At Unknown Event - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to report an unknown event at the 'nuevo' of its declaration, not at its closing brace";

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
        if (!thrown.message.includes("El evento 'noExiste' no existe")) throw new Error(`Unexpected message: ${thrown.message}`);

        const { line, column } = thrown.location ?? { line: -1, column: -1 };
        if (line !== 2 || column !== 1) throw new Error(`The error should point at 2:1, its 'nuevo', and points at ${line}:${column}`);
    }
}
