import { Test } from "../../../Test";

/**
 * @class ChannelGetNameTypeTest
 * @description Validates that it has to reject a boolean as the name of a channel to read.
 */
export class ChannelGetNameTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Get Name Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a boolean as the name of a channel to read";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'obtener canal' espera un valor de tipo 'numero|texto' en 'nombre', se recibió 'booleano'";
}
