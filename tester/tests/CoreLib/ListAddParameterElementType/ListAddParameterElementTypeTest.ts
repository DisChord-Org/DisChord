import { Test } from "../../../Test";

/**
 * @class ListAddParameterElementTypeTest
 * @description It has to reject an element of another type added to a list parameter declared with a type
 */
export class ListAddParameterElementTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ListAddParameterElementType - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an element of another type added to a list parameter declared with a type";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El argumento 1 de 'Lista.agregar' es de tipo 'texto', se esperaba 'numero'";
}
