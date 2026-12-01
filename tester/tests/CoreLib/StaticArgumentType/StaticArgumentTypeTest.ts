import { Test } from "../../../Test";

/**
 * @class StaticArgumentTypeTest
 * @description It has to reject an argument of the wrong type in a call to a static member of the core library
 */
export class StaticArgumentTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'StaticArgumentType - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an argument of the wrong type in a call to a static member of the core library";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El argumento 1 de 'Archivo.leer' es de tipo 'numero', se esperaba 'texto'";
}
