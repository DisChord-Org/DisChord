import { Test } from "../../../Test";

/**
 * @class FunctionReturnEveryPathTest
 * @description Validates that a function whose every path returns a text is inferred to return a text.
 */
export class FunctionReturnEveryPathTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Function Return Every Path - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to infer only the type of the values when every path ends in a devolver (a si with every branch, or a devolver before other statements)";
}
