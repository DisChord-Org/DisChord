import { Test } from "../../../Test";

/**
 * @class ComponentAsBotNotBooleanTest
 * @description It has to reject comoBot written as anything but a boolean
 */
export class ComponentAsBotNotBooleanTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ComponentAsBotNotBoolean - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject comoBot written as anything but a boolean";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "se escribe como";
}
