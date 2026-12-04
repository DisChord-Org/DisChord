import { Test } from "../../../Test";

/**
 * @class CommandAllowedServersTypeTest
 * @description Validates that it has to reject a single text as the allowed servers of a command.
 */
export class CommandAllowedServersTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Command Allowed Servers Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a single text as the allowed servers of a command";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'comando' espera un valor de tipo 'texto[]' en 'servidoresPermitidos', se recibió 'texto'";
}
