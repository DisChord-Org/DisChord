import { Test } from "../../../Test";

/**
 * @class ButtonLabelTypeTest
 * @description Validates that it has to reject a number as the label of a button.
 */
export class ButtonLabelTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Button Label Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the label of a button";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'boton' espera un valor de tipo 'texto' en 'etiqueta', se recibió 'numero'";
}
