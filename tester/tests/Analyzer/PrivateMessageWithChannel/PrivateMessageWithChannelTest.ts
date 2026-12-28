import { Test } from "../../../Test";

/**
 * @class PrivateMessageWithChannelTest
 * @description It has to reject a private message sent to a channel
 */
export class PrivateMessageWithChannelTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'PrivateMessageWithChannel - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a private message sent to a channel";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "no admite 'canal'";
}
