import { Test } from "../../../Test";

/**
 * @class ChannelPermissionEmptyListTest
 * @description It has to reject an empty permisos
 */
export class ChannelPermissionEmptyListTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Permission Empty List - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an empty permisos";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'permisos' está vacía";
}
