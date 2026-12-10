import { Test } from "../../../Test";

/**
 * @class CatchNameAfterBlockTest
 * @description Validates that the name of the error is only visible inside the `capturar`: used after it, it is undeclared.
 */
export class CatchNameAfterBlockTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Catch Name After Block - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject the name of the error outside its capturar";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El nombre 'error' no está declarado";
}
