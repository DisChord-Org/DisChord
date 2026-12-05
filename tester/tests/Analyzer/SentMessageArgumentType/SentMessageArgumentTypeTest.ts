import { Test } from "../../../Test";

/**
 * @class SentMessageArgumentTypeTest
 * @description Validates that it has to check the arguments of a method of the message 'enviar mensaje' gives back, with no annotation.
 */
export class SentMessageArgumentTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Sent Message Argument Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject editing a sent message with a number";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El argumento 1 de 'Mensaje.editar' es de tipo 'numero', se esperaba 'texto'";
}
