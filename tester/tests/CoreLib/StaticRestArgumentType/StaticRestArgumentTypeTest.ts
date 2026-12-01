import { Test } from "../../../Test";

/**
 * @class StaticRestArgumentTypeTest
 * @description It has to check every argument against the rest parameter of a static member
 */
export class StaticRestArgumentTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'StaticRestArgumentType - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to check every argument against the rest parameter of a static member";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El argumento 2 de 'Ruta.unir' es de tipo 'numero', se esperaba 'texto'";
}
