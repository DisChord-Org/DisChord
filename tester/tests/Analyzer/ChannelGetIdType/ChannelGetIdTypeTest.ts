import { Test } from "../../../Test";

/**
 * @class ChannelGetIdTypeTest
 * @description Validates that it has to reject a number as the id of a channel to read.
 */
export class ChannelGetIdTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Get Id Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the id of a channel to read";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'obtener canal' espera un valor de tipo 'bdo|texto' en 'id', se recibió 'numero'";
}
