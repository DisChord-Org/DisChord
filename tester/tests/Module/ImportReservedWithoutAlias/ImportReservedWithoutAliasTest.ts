import { Test } from "../../../Test";

/**
 * @class ImportReservedWithoutAliasTest
 * @description It has to reject importing a reserved word without another name
 */
export class ImportReservedWithoutAliasTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Import Reserved Without Alias - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject importing a reserved word without another name";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "impórtala con otro nombre";
}
