import { Test } from "../../../Test";

/**
 * @class RoleNotARoleTest
 * @description It has to throw when the rol of a role block is a number
 */
export class RoleNotARoleTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Role Not A Role - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw when the rol of a role block is a number";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "debe ser un rol, un texto con su identificador o una promesa de uno";
}
