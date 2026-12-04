import { Test } from "../../../Test";

/**
 * @class ChannelNsfwTypeTest
 * @description Validates that it has to reject a text as the nsfw flag of a channel.
 */
export class ChannelNsfwTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Nsfw Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a text as the nsfw flag of a channel";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'crear canal' espera un valor de tipo 'booleano' en 'nsfw', se recibió 'texto'";
}
