import { Test } from "../../../Test";

/**
 * @class ComponentUnknownPropertyTest
 * @description It has to reject a property a component does not have
 */
export class ComponentUnknownPropertyTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ComponentUnknownProperty - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a property a component does not have";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Un componente no tiene la propiedad 'nombre'";
}
