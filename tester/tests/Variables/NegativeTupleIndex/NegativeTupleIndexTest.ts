import { Test } from "../../../Test";

/**
 * @class NegativeTupleIndexTest
 * @description Validates that a negative literal index of a tuple is rejected.
 */
export class NegativeTupleIndexTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Negative Tuple Index - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a negative index of a tuple";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El índice -1 está fuera de rango";
}
