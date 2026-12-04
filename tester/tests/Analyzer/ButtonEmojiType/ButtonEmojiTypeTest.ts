import { Test } from "../../../Test";

/**
 * @class ButtonEmojiTypeTest
 * @description Validates that it has to reject a number as the emoji of a button.
 */
export class ButtonEmojiTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Button Emoji Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the emoji of a button";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'boton' espera un valor de tipo 'bdo|texto' en 'emoji', se recibió 'numero'";
}
