import { Test } from "../../../Test";

/**
 * @class MessageMethodArgumentTypeTest
 * @description Validates that it has to reject a reply that is not a text.
 */
export class MessageMethodArgumentTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Message Method Argument Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a reply that is not a text";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El argumento 1 de 'Mensaje.responder' es de tipo 'numero', se esperaba 'texto'";
}
