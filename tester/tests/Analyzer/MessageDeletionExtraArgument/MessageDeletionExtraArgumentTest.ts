import { Test } from "../../../Test";

/**
 * @class MessageDeletionExtraArgumentTest
 * @description Validates that it has to reject more than the reason when deleting a message.
 */
export class MessageDeletionExtraArgumentTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Message Deletion Extra Argument - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject more than the reason when deleting a message";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'Mensaje.borrar' espera de 0 a 1 argumento(s) pero se le pasaron 2";
}
