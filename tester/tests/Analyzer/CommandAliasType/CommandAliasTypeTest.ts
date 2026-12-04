import { Test } from "../../../Test";

/**
 * @class CommandAliasTypeTest
 * @description Validates that it has to reject a list of numbers as the aliases of a command.
 */
export class CommandAliasTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Command Alias Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a list of numbers as the aliases of a command";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'comando' espera un valor de tipo 'texto[]' en 'alias', se recibió 'numero[]'";
}
