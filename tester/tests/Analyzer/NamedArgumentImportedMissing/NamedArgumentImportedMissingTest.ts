import { Test } from "../../../Test";

/**
 * @class NamedArgumentImportedMissingTest
 * @description It has to throw when a typed parameter of an imported function is left out
 */
export class NamedArgumentImportedMissingTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'NamedArgumentImportedMissing - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw when a typed parameter of an imported function is left out";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Falta el argumento 'a'";
}
