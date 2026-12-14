import { Test } from "../../../Test";

/**
 * @class EventMessageDeleteUncachedTest
 * @description It has to keep the ids of a message deleted apart and leave the message undefined if it was not cached
 */
export class EventMessageDeleteUncachedTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Event Message Delete Uncached - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to keep the ids of a message deleted apart and leave the message undefined if it was not cached";
}
