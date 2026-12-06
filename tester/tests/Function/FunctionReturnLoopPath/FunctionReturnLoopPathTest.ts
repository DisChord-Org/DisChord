import { Test } from "../../../Test";

/**
 * @class FunctionReturnLoopPathTest
 * @description Validates that a `devolver` inside a loop doesn't count as the function always returning, as the loop may not run.
 */
export class FunctionReturnLoopPathTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Function Return Loop Path - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to infer 'indefinido' as part of the return type of a function that returns only inside a loop";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "indefinido|texto";
}
