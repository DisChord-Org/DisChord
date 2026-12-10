import { Test } from "../../../Test";

/**
 * @class TryCatchNestedTest
 * @description Validates that an `intentar` inside the body and inside the `capturar` of another one is emitted nested, each error bound in its own block, the inner one hiding the outer one of the same name.
 */
export class TryCatchNestedTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Try Catch Nested - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to emit nested try/catch blocks";
}
