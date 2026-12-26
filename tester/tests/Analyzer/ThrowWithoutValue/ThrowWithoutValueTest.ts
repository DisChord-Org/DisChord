import { Test } from "../../../Test";

/**
 * @class ThrowWithoutValueTest
 * @description It has to throw when lanzar has nothing to throw
 */
export class ThrowWithoutValueTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ThrowWithoutValue - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw when lanzar has nothing to throw";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Después de 'lanzar' va el error";
}
