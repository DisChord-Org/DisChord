import { Test } from "../../../Test";

/**
 * @class EventMessageEditedSelfGuardTest
 * @description It has to ignore the bot's own messages in a message-edited event, so one that edits or sends a message does not answer itself forever
 */
export class EventMessageEditedSelfGuardTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Event Message Edited Self Guard - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to ignore the bot's own messages in a message-edited event, so one that edits or sends a message does not answer itself forever";
}
