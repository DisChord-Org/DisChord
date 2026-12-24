import { Test } from "../../../Test";

/**
 * @class ImportNodeMissingTest
 * @description It has to throw when the module of Node does not exist
 */
export class ImportNodeMissingTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ImportNodeMissing - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw when the module of Node does not exist";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "no es un módulo de Node";
}
