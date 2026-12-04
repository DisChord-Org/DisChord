import { Test } from "../../../Test";

/**
 * @class ChannelNameTypeTest
 * @description Validates that it has to reject a number as the name of a channel to create.
 */
export class ChannelNameTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Name Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the name of a channel to create";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'crear canal' espera un valor de tipo 'texto' en 'nombre', se recibió 'numero'";
}
