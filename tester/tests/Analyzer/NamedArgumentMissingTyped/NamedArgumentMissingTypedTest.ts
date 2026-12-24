import { Test } from "../../../Test";

/**
 * @class NamedArgumentMissingTypedTest
 * @description It has to throw with a typed parameter left out
 */
export class NamedArgumentMissingTypedTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'NamedArgumentMissingTyped - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw with a typed parameter left out";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Falta el argumento";
}
