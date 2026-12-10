import { Test } from "../../../Test";

/**
 * @class CatchNameWithParenthesesTest
 * @description Validates that the name of the error written between parentheses, as in JavaScript, is rejected saying it goes without them.
 */
export class CatchNameWithParenthesesTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Catch Name With Parentheses - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject the name of the error between parentheses";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Después de 'capturar' va el nombre del error, sin paréntesis, o directamente el bloque '{'";
}
