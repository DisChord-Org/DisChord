import { Test } from "../../../Test";

/**
 * @class RangeNonNumericArgumentTest
 * @description It has to reject a rango whose argument is not a number
 */
export class RangeNonNumericArgumentTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'RangeNonNumericArgument - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a rango whose argument is not a number";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El argumento 1 de 'rango' es de tipo 'texto', se esperaba 'numero'";
}
