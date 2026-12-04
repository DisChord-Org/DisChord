import { Test } from "../../../Test";

/**
 * @class MessageDeletionInLoopTest
 * @description Validates that it has to reject deleting a message inside a loop.
 */
export class MessageDeletionInLoopTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Message Deletion In Loop - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject deleting a message inside a loop";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'borrar' un mensaje no puede usarse dentro de un bucle";
}
