import { Test } from "../../../Test";

/**
 * @class ChannelServerTypeTest
 * @description Validates that it has to reject a number as the server of a channel to create.
 */
export class ChannelServerTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Server Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the server of a channel to create";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'crear canal' espera un valor de tipo 'bdo|texto' en 'servidor', se recibió 'numero'";
}
