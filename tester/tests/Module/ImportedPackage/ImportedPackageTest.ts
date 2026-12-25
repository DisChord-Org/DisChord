import { Test } from "../../../Test";

/**
 * @class ImportedPackageTest
 * @description It has to import an installed package as written, and a local file before a package of the same name
 */
export class ImportedPackageTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ImportedPackage - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to import an installed package as written, and a local file before a package of the same name";
}
