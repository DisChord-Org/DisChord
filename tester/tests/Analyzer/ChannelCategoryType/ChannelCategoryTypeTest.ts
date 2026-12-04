import { Test } from "../../../Test";

/**
 * @class ChannelCategoryTypeTest
 * @description Validates that it has to reject a number as the category of a channel.
 */
export class ChannelCategoryTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Category Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the category of a channel";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'crear canal' espera un valor de tipo 'bdo|texto' en 'categoria', se recibió 'numero'";
}
