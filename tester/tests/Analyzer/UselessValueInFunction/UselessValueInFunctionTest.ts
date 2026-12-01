import { Test } from "../../../Test";

/**
 * @class UselessValueInFunctionTest
 * @description It has to reject a value alone inside the body of a function
 */
export class UselessValueInFunctionTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'UselessValueInFunction - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a value alone inside the body of a function";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Un valor suelto no hace nada como sentencia";
}
