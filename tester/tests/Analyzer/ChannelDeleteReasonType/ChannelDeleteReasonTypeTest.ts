import { Test } from "../../../Test";

/**
 * @class ChannelDeleteReasonTypeTest
 * @description Validates that it has to reject a number as the reason to delete a channel.
 */
export class ChannelDeleteReasonTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Delete Reason Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the reason to delete a channel";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'borrar canal' espera un valor de tipo 'texto' en 'razon', se recibió 'numero'";
}
