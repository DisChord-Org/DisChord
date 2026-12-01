import { Test } from "../../../Test";

/**
 * @class UselessValueStatementTest
 * @description It has to reject the values that follow a declaration with no operator between them
 */
export class UselessValueStatementTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'UselessValueStatement - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject the values that follow a declaration with no operator between them";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Un valor suelto no hace nada como sentencia";
}
