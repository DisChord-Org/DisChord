import { Test } from "../../../Test";

/**
 * @class CatchWithoutTryTest
 * @description Validates that a `capturar` that does not follow the block of an `intentar` is rejected.
 */
export class CatchWithoutTryTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Catch Without Try - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a capturar without intentar";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'capturar' solo puede ir justo después del bloque de un 'intentar'";
}
