import { Test } from "../../../Test";

/**
 * @class ModalRangeInvertedTest
 * @description It has to reject a field whose minimum is over its maximum
 */
export class ModalRangeInvertedTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ModalRangeInverted - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a field whose minimum is over its maximum";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "no puede ser mayor";
}
