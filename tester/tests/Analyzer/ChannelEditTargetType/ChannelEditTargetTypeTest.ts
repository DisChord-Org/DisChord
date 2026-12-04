import { Test } from "../../../Test";

/**
 * @class ChannelEditTargetTypeTest
 * @description Validates that it has to reject a number as the channel to edit.
 */
export class ChannelEditTargetTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Edit Target Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the channel to edit";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'editar canal' espera un valor de tipo 'bdo|texto' en 'canal', se recibió 'numero'";
}
