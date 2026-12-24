import { Test } from "../../../Test";

/**
 * @class NamedArgumentUnknownTest
 * @description It has to throw with a name that is no parameter
 */
export class NamedArgumentUnknownTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'NamedArgumentUnknown - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw with a name that is no parameter";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "no tiene ningún parámetro";
}
