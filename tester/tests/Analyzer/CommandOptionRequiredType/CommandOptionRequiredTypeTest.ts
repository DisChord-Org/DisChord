import { Test } from "../../../Test";

/**
 * @class CommandOptionRequiredTypeTest
 * @description Validates that it has to reject a text as the requerido of a command option.
 */
export class CommandOptionRequiredTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Command Option Required Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a text as the requerido of a command option";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'opcion' espera un valor de tipo 'booleano' en 'requerido', se recibió 'texto'";
}
