import { Test } from "../../../Test";

/**
 * @class ListInsertElementTypeTest
 * @description It has to reject an element of another type inserted into a list declared with a type
 */
export class ListInsertElementTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ListInsertElementType - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an element of another type inserted into a list declared with a type";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El argumento 3 de 'Lista.insertar' es de tipo 'texto', se esperaba 'numero'";
}
