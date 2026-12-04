import { Test } from "../../../Test";

/**
 * @class MessageMethodOutsideAsyncTest
 * @description Validates that it has to reject deleting a message from a function that is not async.
 */
export class MessageMethodOutsideAsyncTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Message Method Outside Async - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject deleting a message from a function that is not async";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Se llama a la función asíncrona 'borrar' desde una función que no es asíncrona";
}
