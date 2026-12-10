import { Test } from "../../../Test";

/**
 * @class CatchWithoutTryInCommandTest
 * @description Validates that a `capturar` without a name that opens the body of a command is read as code, and so rejected for having no `intentar` before it, and not as a property called `capturar`.
 */
export class CatchWithoutTryInCommandTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Catch Without Try In Command - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a capturar without intentar at the start of a command body";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'capturar' solo puede ir justo después del bloque de un 'intentar'";
}
