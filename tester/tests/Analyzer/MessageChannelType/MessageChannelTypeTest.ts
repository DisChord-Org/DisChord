import { Test } from "../../../Test";

/**
 * @class MessageChannelTypeTest
 * @description Validates that it has to reject a number as the channel of a message.
 */
export class MessageChannelTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Message Channel Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the channel of a message";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'mensaje' espera un valor de tipo 'bdo|texto' en 'canal', se recibió 'numero'";
}
