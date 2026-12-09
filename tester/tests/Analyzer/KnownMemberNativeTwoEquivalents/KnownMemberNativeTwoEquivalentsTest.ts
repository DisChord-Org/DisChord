import { Test } from "../../../Test";

/**
 * @class KnownMemberNativeTwoEquivalentsTest
 * @description Validates that it has to give every name the language has for a JavaScript member.
 */
export class KnownMemberNativeTwoEquivalentsTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Known Member Native Two Equivalents - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to give every name the language has for a JavaScript member";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'splice' no existe en un valor de tipo 'numero[]'. Es el nombre en JavaScript; en DisChord se escribe 'insertar' o 'eliminar'.";
}
