import { Test } from "../../../Test";

/**
 * @class ListAddRestElementTypeTest
 * @description It has to check every element added to a list declared with a type
 */
export class ListAddRestElementTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ListAddRestElementType - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to check every element added to a list declared with a type";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El argumento 2 de 'Lista.agregar' es de tipo 'texto', se esperaba 'numero'";
}
