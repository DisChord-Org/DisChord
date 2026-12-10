import { Test } from "../../../Test";

/**
 * @class CatchNameInjectedTest
 * @description Validates that the error of a `capturar` inside a command cannot be named like a name the command defines for its body, like the variable of a loop.
 */
export class CatchNameInjectedTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Catch Name Injected - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an error named like a name the command defines";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "No se puede declarar 'contexto': el comando 'prueba' ya lo define.";
}
