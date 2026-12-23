import { Test } from "../../../Test";

/**
 * @class ChannelPermissionBothWaysTest
 * @description It has to reject a permission in permitir and denegar at once
 */
export class ChannelPermissionBothWaysTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Permission Both Ways - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a permission in permitir and denegar at once";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'verCanal' no puede estar en 'permitir' y en 'denegar'";
}
