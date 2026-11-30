import { Test } from "../../../Test";

/**
 * @class ReservedLoopVariableTest
 * @description Validates that a reserved word used as the variable of a loop is rejected saying it is a reserved word.
 */
export class ReservedLoopVariableTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Reserved Loop Variable - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a reserved word as the variable of a loop, saying it is a reserved word";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'si' es una palabra reservada del lenguaje";
}
