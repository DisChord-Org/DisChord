import { Test } from "../../../Test";

/**
 * @class ChannelPermissionNothingTest
 * @description It has to reject an entry that gives and takes away nothing
 */
export class ChannelPermissionNothingTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Permission Nothing - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an entry that gives and takes away nothing";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "necesita algo en 'permitir' o en 'denegar'";
}
