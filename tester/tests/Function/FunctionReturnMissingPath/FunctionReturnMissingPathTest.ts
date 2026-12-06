import { Test } from "../../../Test";

/**
 * @class FunctionReturnMissingPathTest
 * @description Validates that a function with a path that returns nothing is not inferred to return only what the other path does.
 */
export class FunctionReturnMissingPathTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Function Return Missing Path - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to infer 'indefinido' as part of the return type of a function with a path that doesn't return";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "indefinido|texto";
}
