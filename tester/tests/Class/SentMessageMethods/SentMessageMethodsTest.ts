import { Test } from "../../../Test";

/**
 * @class SentMessageMethodsTest
 * @description Validates that the message `enviar mensaje` gives back is a `Mensaje`: its methods are awaited without annotating it.
 */
export class SentMessageMethodsTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Sent Message Methods - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to await the methods of the message 'enviar mensaje' gives back, with no annotation";
}
