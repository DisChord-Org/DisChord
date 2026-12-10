import { Test } from "../../../Test";

/**
 * @class TryCatchReturnOnlyInTryTest
 * @description Validates that a function that returns only in its `intentar` can reach its end through the `capturar`, so its inferred return type admits `indefinido`.
 */
export class TryCatchReturnOnlyInTryTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Try Catch Return Only In Try - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to add indefinido to the return type when the capturar does not return";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "La variable 'n' se declaró con tipo 'numero' pero se le asignó un valor de tipo 'indefinido|numero'";
}
