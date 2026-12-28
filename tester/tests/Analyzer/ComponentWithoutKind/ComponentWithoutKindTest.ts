import { Test } from "../../../Test";

/**
 * @class ComponentWithoutKindTest
 * @description It has to say that a componente lacks its kind
 */
export class ComponentWithoutKindTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ComponentWithoutKind - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to say that a componente lacks its kind";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "va 'boton', 'menu' o 'modal'";
}
