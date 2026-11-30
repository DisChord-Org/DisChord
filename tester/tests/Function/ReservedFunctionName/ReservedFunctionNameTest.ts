import { Test } from "../../../Test";

/**
 * @class ReservedFunctionNameTest
 * @description It has to reject a reserved word as a function name, saying it is a reserved word
 */
export class ReservedFunctionNameTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ReservedFunctionName - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a reserved word as a function name, saying it is a reserved word";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'si' es una palabra reservada del lenguaje";
}
