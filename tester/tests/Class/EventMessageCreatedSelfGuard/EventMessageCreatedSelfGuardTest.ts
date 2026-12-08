import { Test } from "../../../Test";

/**
 * @class EventMessageCreatedSelfGuardTest
 * @description It has to ignore the bot's own messages in a message-created event, so one that sends a message does not answer itself forever
 */
export class EventMessageCreatedSelfGuardTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Event Message Created Self Guard - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to ignore the bot's own messages in a message-created event, so one that sends a message does not answer itself forever";
}
