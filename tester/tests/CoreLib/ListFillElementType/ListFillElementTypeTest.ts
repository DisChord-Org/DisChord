import { Test } from "../../../Test";

/**
 * @class ListFillElementTypeTest
 * @description It has to reject filling a list declared with a type with a value of another type
 */
export class ListFillElementTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ListFillElementType - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject filling a list declared with a type with a value of another type";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El argumento 1 de 'Lista.llenar' es de tipo 'texto', se esperaba 'numero'";
}
