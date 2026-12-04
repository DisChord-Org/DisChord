import { Test } from "../../../Test";

/**
 * @class MessageOptionalArgumentTypeTest
 * @description Validates that it has to check the arguments of a method on the previous message of an edit.
 */
export class MessageOptionalArgumentTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Message Optional Argument Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to check the arguments of a method on the previous message of an edit";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El argumento 1 de 'Mensaje.editar' es de tipo 'booleano', se esperaba 'texto'";
}
