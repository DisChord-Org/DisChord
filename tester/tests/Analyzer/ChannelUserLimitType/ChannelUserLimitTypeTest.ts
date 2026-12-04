import { Test } from "../../../Test";

/**
 * @class ChannelUserLimitTypeTest
 * @description Validates that it has to reject a text as the user limit of a channel.
 */
export class ChannelUserLimitTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel User Limit Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a text as the user limit of a channel";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'crear canal' espera un valor de tipo 'numero' en 'limiteUsuarios', se recibió 'texto'";
}
