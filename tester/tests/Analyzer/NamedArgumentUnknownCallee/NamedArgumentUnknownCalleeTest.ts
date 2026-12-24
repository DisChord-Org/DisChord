import { Test } from "../../../Test";

/**
 * @class NamedArgumentUnknownCalleeTest
 * @description It has to throw with a named argument in a call to the core library
 */
export class NamedArgumentUnknownCalleeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'NamedArgumentUnknownCallee - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw with a named argument in a call to the core library";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "declarado en este fichero";
}
