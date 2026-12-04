import { Test } from "../../../Test";

/**
 * @class ChannelListNameTypeTest
 * @description Validates that it has to reject a boolean as the name listar canales filters by.
 */
export class ChannelListNameTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel List Name Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a boolean as the name listar canales filters by";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'listar canales' espera un valor de tipo 'numero|texto' en 'nombre', se recibió 'booleano'";
}
