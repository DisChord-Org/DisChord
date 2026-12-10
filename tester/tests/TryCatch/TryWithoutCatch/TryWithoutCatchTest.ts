import { Test } from "../../../Test";

/**
 * @class TryWithoutCatchTest
 * @description Validates that an `intentar` without its `capturar` is rejected saying it is missing.
 */
export class TryWithoutCatchTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Try Without Catch - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an intentar without capturar";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Falta 'capturar' después del bloque de 'intentar'";
}
