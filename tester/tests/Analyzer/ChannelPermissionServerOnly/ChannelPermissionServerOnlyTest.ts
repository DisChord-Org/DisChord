import { Test } from "../../../Test";

/**
 * @class ChannelPermissionServerOnlyTest
 * @description It has to reject a server permission in permisos
 */
export class ChannelPermissionServerOnlyTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Permission Server Only - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a server permission in permisos";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Permiso de canal desconocido: 'banearMiembros'";
}
