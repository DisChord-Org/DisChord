import { Test } from "../../../Test";

/**
 * @class ChannelSlowModeTypeTest
 * @description Validates that it has to reject a text as the slow mode of a channel.
 */
export class ChannelSlowModeTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Slow Mode Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a text as the slow mode of a channel";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'crear canal' espera un valor de tipo 'numero' en 'modoLento', se recibió 'texto'";
}
