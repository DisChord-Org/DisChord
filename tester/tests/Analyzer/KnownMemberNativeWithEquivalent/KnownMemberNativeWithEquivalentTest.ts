import { Test } from "../../../Test";

/**
 * @class KnownMemberNativeWithEquivalentTest
 * @description Validates that it has to reject a JavaScript member that the language writes in Spanish and give its name.
 */
export class KnownMemberNativeWithEquivalentTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Known Member Native With Equivalent - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a JavaScript member that the language writes in Spanish and give its name";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'toUpperCase' no existe en un valor de tipo 'texto'. Es el nombre en JavaScript; en DisChord se escribe 'mayusculas'.";
}
