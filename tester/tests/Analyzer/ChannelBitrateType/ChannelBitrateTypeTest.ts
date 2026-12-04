import { Test } from "../../../Test";

/**
 * @class ChannelBitrateTypeTest
 * @description Validates that it has to reject a boolean as the bitrate of a channel.
 */
export class ChannelBitrateTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Bitrate Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a boolean as the bitrate of a channel";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'crear canal' espera un valor de tipo 'numero' en 'bitrate', se recibió 'booleano'";
}
