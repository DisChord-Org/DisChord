import { Test } from "../../../Test";

/**
 * @class LooseFunctionActionInLoopTest
 * @description It has to reject calling inside a loop a function that changes the server
 */
export class LooseFunctionActionInLoopTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'LooseFunctionActionInLoop - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject calling inside a loop a function that changes the server";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "no puede llamarse dentro de un bucle";
}
