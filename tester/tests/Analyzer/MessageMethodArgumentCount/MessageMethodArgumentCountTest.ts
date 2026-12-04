import { Test } from "../../../Test";

/**
 * @class MessageMethodArgumentCountTest
 * @description Validates that it has to reject a reaction without an emoji.
 */
export class MessageMethodArgumentCountTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Message Method Argument Count - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a reaction without an emoji";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'Mensaje.reaccionar' espera 1 argumento(s) pero se le pasaron 0";
}
