import { Test } from "../../../Test";

/**
 * @class ChannelPermissionTwoTargetsTest
 * @description It has to reject an entry with rol and miembro at once
 */
export class ChannelPermissionTwoTargetsTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Permission Two Targets - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an entry with rol and miembro at once";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'rol' o 'miembro', uno de los dos";
}
