import { Test } from "../../../Test";

/**
 * @class InvitationLimitTest
 * @description It has to throw when the uses of an invitation are out of range
 */
export class InvitationLimitTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'InvitationLimit - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw when the uses of an invitation are out of range";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "es un número entero de 0 a 100";
}
