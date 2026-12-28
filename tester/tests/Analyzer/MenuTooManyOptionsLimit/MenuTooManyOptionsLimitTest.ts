import { Test } from "../../../Test";

/**
 * @class MenuTooManyOptionsLimitTest
 * @description It has to reject a menu that asks for more choices than it has
 */
export class MenuTooManyOptionsLimitTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'MenuTooManyOptionsLimit - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a menu that asks for more choices than it has";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "no puede pasar del n";
}
