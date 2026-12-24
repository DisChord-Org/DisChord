import { Test } from "../../../Test";

/**
 * @class NamedArgumentTwiceTest
 * @description It has to throw with a parameter given twice
 */
export class NamedArgumentTwiceTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'NamedArgumentTwice - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw with a parameter given twice";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "recibe dos argumentos";
}
