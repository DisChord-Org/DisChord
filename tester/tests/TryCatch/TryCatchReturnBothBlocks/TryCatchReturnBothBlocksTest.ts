import { Test } from "../../../Test";

/**
 * @class TryCatchReturnBothBlocksTest
 * @description Validates that a function whose `intentar` and `capturar` both end in a `devolver` always returns, so its inferred return type has no `indefinido` and fits a variable declared with that type.
 */
export class TryCatchReturnBothBlocksTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Try Catch Return Both Blocks - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to infer the return type of a function that returns in both blocks";
}
