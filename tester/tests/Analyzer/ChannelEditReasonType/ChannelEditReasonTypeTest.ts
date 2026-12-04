import { Test } from "../../../Test";

/**
 * @class ChannelEditReasonTypeTest
 * @description Validates that it has to reject a number as the reason to edit a channel.
 */
export class ChannelEditReasonTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Edit Reason Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the reason to edit a channel";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'editar canal' espera un valor de tipo 'texto' en 'razon', se recibió 'numero'";
}
