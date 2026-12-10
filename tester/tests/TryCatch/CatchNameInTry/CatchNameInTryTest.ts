import { Test } from "../../../Test";

/**
 * @class CatchNameInTryTest
 * @description Validates that the name of the error is not visible in the tried body either.
 */
export class CatchNameInTryTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Catch Name In Try - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject the name of the error in the tried body";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El nombre 'error' no está declarado";
}
