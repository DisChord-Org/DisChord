import { Test } from "../../../Test";

/**
 * @class VariableNumberAsNameTest
 * @description It has to keep the generic message when what stands where a name goes is not a reserved word
 */
export class VariableNumberAsNameTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'VariableNumberAsName - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to keep the generic message when what stands where a name goes is not a reserved word";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Se debe especificar un nombre para la variable. (En su lugar se encontró '5')";
}
