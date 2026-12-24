import { Test } from "../../../Test";

/**
 * @class RoleDeletionInLoopTest
 * @description It has to throw when borrar rol is inside a loop
 */
export class RoleDeletionInLoopTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'RoleDeletionInLoop - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw when borrar rol is inside a loop";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "no puede usarse dentro de un bucle";
}
