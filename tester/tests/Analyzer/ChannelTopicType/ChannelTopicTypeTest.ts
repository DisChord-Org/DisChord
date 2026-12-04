import { Test } from "../../../Test";

/**
 * @class ChannelTopicTypeTest
 * @description Validates that it has to reject a number as the topic of a channel.
 */
export class ChannelTopicTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Topic Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the topic of a channel";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'crear canal' espera un valor de tipo 'texto' en 'tema', se recibió 'numero'";
}
