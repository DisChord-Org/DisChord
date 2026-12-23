import { Test } from "../../../Test";

/**
 * @class ChannelPermissionNoTargetTest
 * @description It has to reject an entry without rol or miembro
 */
export class ChannelPermissionNoTargetTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Permission No Target - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an entry without rol or miembro";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'rol' o 'miembro', uno de los dos";
}
