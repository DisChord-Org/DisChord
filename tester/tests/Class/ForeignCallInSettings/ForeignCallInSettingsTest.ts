import { Test } from "../../../Test";

/**
 * @class ForeignCallInSettingsTest
 * @description It has to leave without await a call to Node in the description of a command and in the filter of a collector
 */
export class ForeignCallInSettingsTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ForeignCallInSettings - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to leave without await a call to Node in the description of a command and in the filter of a collector";
}
