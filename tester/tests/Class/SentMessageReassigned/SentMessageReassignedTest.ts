import { Test } from "../../../Test";

/**
 * @class SentMessageReassignedTest
 * @description Validates that a variable holding a sent message can still be given another value: it is not annotated, so it stops being a `Mensaje`.
 */
export class SentMessageReassignedTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Sent Message Reassigned - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to let a variable holding a sent message be reassigned to another type";
}
