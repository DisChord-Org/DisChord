import { Test } from "../../../Test";

/**
 * @class ButtonIdTypeTest
 * @description Validates that it has to reject a number as the id of a button.
 */
export class ButtonIdTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Button Id Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the id of a button";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'boton' espera un valor de tipo 'texto' en 'id', se recibió 'numero'";
}
