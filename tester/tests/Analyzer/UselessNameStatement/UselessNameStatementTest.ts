import { Test } from "../../../Test";

/**
 * @class UselessNameStatementTest
 * @description It has to reject a name alone as a statement
 */
export class UselessNameStatementTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'UselessNameStatement - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a name alone as a statement";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Un valor suelto no hace nada como sentencia";
}
