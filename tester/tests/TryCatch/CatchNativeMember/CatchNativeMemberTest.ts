import { Test } from "../../../Test";

/**
 * @class CatchNativeMemberTest
 * @description Validates that a member of the error written with its JavaScript name is rejected, giving its name in the language.
 */
export class CatchNativeMemberTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Catch Native Member - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject err.message saying it is mensaje";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'message' no existe en un valor de tipo 'Error'. Es el nombre en JavaScript; en DisChord se escribe 'mensaje'.";
}
