import { Test } from "../../../Test";

/**
 * @class UselessStatementWithEffectTest
 * @description Validates that an operation with a call in it, which runs it only when the left side holds, is still accepted as a statement.
 */
export class UselessStatementWithEffectTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Useless Statement With Effect - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to accept an operation that contains a call as a statement";
}
