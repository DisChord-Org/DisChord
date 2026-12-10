import { Test } from "../../../Test";

/**
 * @class TryCatchEventBodyTest
 * @description Validates that an `intentar` that opens a block with no properties at all (the body of an event) is read as code and not as a property called `intentar`.
 */
export class TryCatchEventBodyTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Try Catch Event Body - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to read an intentar that opens a block as code";
}
