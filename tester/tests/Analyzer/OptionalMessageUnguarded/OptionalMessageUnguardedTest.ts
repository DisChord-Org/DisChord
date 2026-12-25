import { Test } from "../../../Test";

/**
 * @class OptionalMessageUnguardedTest
 * @description It has to throw when the message of mensajeBorrado is read without looking at it
 */
export class OptionalMessageUnguardedTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'OptionalMessageUnguarded - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw when the message of mensajeBorrado is read without looking at it";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'mensaje' puede ser 'indefinido'";
}
