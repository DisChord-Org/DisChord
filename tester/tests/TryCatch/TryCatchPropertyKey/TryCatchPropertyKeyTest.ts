import { Test } from "../../../Test";

/**
 * @class TryCatchPropertyKeyTest
 * @description Validates that `intentar` followed by a plain value is still a property key of a block, like any other reserved word.
 */
export class TryCatchPropertyKeyTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Try Catch Property Key - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to keep intentar with a plain value as a property key";
}
