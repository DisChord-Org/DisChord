import { Test } from "../../../Test";

/**
 * @class CatchActionInLoopTest
 * @description Validates that a write action inside a loop is still rejected when the loop is inside a `capturar`.
 */
export class CatchActionInLoopTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Catch Action In Loop - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a write action in a loop inside a capturar";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "no puede usarse dentro de un bucle";
}
