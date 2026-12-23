import { Test } from "../../../Test";

/**
 * @class ChannelPermissionNotABlockTest
 * @description It has to reject an entry of permisos that is not a block
 */
export class ChannelPermissionNotABlockTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Permission Not A Block - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an entry of permisos that is not a block";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Cada entrada de 'permisos' es un bloque";
}
