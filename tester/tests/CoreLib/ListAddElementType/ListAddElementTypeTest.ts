import { Test } from "../../../Test";

/**
 * @class ListAddElementTypeTest
 * @description It has to reject an element of another type added to a list declared with a type
 */
export class ListAddElementTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ListAddElementType - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an element of another type added to a list declared with a type";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El argumento 1 de 'Lista.agregar' es de tipo 'texto', se esperaba 'numero'";
}
