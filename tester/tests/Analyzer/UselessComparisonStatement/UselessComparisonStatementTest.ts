import { Test } from "../../../Test";

/**
 * @class UselessComparisonStatementTest
 * @description It has to reject a comparison whose result is not used
 */
export class UselessComparisonStatementTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'UselessComparisonStatement - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a comparison whose result is not used";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Esta operación no hace nada: su resultado no se usa";
}
