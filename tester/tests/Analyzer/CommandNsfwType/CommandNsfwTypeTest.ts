import { Test } from "../../../Test";

/**
 * @class CommandNsfwTypeTest
 * @description Validates that it has to reject a text as the nsfw flag of a command.
 */
export class CommandNsfwTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Command Nsfw Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a text as the nsfw flag of a command";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'comando' espera un valor de tipo 'booleano' en 'nsfw', se recibió 'texto'";
}
