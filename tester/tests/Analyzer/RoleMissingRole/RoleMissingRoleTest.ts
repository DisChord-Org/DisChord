import { Test } from "../../../Test";

/**
 * @class RoleMissingRoleTest
 * @description It has to throw when dar rol has no rol
 */
export class RoleMissingRoleTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Role Missing Role - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw when dar rol has no rol";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "se esperaba 'rol'";
}
