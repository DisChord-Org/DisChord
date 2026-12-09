import { Test } from "../../../Test";

/**
 * @class KnownMemberNativePropertyTest
 * @description Validates that it has to reject a JavaScript property and give its name in the language.
 */
export class KnownMemberNativePropertyTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Known Member Native Property - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a JavaScript property and give its name in the language";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'size' no existe en un valor de tipo 'Mapa'. Es el nombre en JavaScript; en DisChord se escribe 'tamano'.";
}
