import { Test } from "../../../Test";

/**
 * @class KnownMemberNativeWithoutEquivalentTest
 * @description Validates that it has to reject a JavaScript member the language lacks and point to js(...).
 */
export class KnownMemberNativeWithoutEquivalentTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Known Member Native Without Equivalent - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a JavaScript member the language lacks and point to js(...)";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'bold' no existe en un valor de tipo 'texto'. Es de JavaScript y DisChord no lo tiene en Texto; si lo necesitas, usa js(...).";
}
