import { Test } from "../../../Test";

/**
 * @class ChannelDeleteTargetTypeTest
 * @description Validates that it has to reject a user as the channel to delete.
 */
export class ChannelDeleteTargetTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Delete Target Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a user as the channel to delete";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'borrar canal' espera un valor de tipo 'bdo|texto' en 'canal', se recibió 'Usuario'";
}
