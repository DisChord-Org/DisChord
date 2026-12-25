import { Test } from "../../../Test";

/**
 * @class ImportPackageMissingTest
 * @description It has to throw when a bare name is neither a file nor an installed package
 */
export class ImportPackageMissingTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ImportPackageMissing - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw when a bare name is neither a file nor an installed package";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Para el módulo de Node, escribe 'node:fs'";
}
