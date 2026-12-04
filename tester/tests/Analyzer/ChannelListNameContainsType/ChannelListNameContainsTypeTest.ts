import { Test } from "../../../Test";

/**
 * @class ChannelListNameContainsTypeTest
 * @description Validates that it has to reject a list as the part of the name listar canales filters by.
 */
export class ChannelListNameContainsTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel List Name Contains Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a list as the part of the name listar canales filters by";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'listar canales' espera un valor de tipo 'numero|texto' en 'nombreContiene', se recibió 'texto[]'";
}
