import { Test } from "../../../Test";

/**
 * @class RoleDeletionInItsEventTest
 * @description It has to throw when borrar rol is inside rolBorrado
 */
export class RoleDeletionInItsEventTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'RoleDeletionInItsEvent - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw when borrar rol is inside rolBorrado";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "rolBorrado";
}
