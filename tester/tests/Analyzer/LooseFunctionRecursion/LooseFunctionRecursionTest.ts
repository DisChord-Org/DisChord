import { Test } from "../../../Test";

/**
 * @class LooseFunctionRecursionTest
 * @description It has to reject a function that changes the server and calls itself
 */
export class LooseFunctionRecursionTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'LooseFunctionRecursion - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a function that changes the server and calls itself";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "no puede llamarse a";
}
