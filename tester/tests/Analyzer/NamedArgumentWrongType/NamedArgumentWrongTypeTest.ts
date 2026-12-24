import { Test } from "../../../Test";

/**
 * @class NamedArgumentWrongTypeTest
 * @description It has to throw with a named argument of the wrong type
 */
export class NamedArgumentWrongTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'NamedArgumentWrongType - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw with a named argument of the wrong type";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "texto";
}
