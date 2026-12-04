import { Test } from "../../../Test";

/**
 * @class ChannelPositionTypeTest
 * @description Validates that it has to reject a text as the position of a channel.
 */
export class ChannelPositionTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Position Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a text as the position of a channel";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'crear canal' espera un valor de tipo 'numero' en 'posicion', se recibió 'texto'";
}
