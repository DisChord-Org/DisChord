import { Test } from "../../../Test";

/**
 * @class ModalFromCollectorStopTest
 * @description It has to reject a modal where a collector has no press to answer
 */
export class ModalFromCollectorStopTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ModalFromCollectorStop - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a modal where a collector has no press to answer";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "va en la funci";
}
