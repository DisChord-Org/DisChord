import { Test } from "../../../Test";

/**
 * @class ListAddStartElementTypeTest
 * @description It has to reject an element of another type added at the start of a list declared with a type
 */
export class ListAddStartElementTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ListAddStartElementType - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an element of another type added at the start of a list declared with a type";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El argumento 1 de 'Lista.agregarInicio' es de tipo 'booleano', se esperaba 'numero'";
}
