import { Test } from "../../../Test";

/**
 * @class MessageContentTypeTest
 * @description Validates that it has to reject a boolean as the content of a message.
 */
export class MessageContentTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Message Content Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a boolean as the content of a message";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'mensaje' espera un valor de tipo 'numero|texto' en 'contenido', se recibió 'booleano'";
}
