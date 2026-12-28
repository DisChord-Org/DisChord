import { Test } from "../../../Test";

/**
 * @class MenuRangeInvertedTest
 * @description It has to reject a menu whose minimum is over its maximum
 */
export class MenuRangeInvertedTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'MenuRangeInverted - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a menu whose minimum is over its maximum";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "no puede ser mayor";
}
