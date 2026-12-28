import { Test } from "../../../Test";

/**
 * @class ShowModalInEventTest
 * @description It has to reject showing a modal where there is no interaction
 */
export class ShowModalInEventTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ShowModalInEvent - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject showing a modal where there is no interaction";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'mostrar modal' responde a una interacci";
}
