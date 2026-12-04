import { Test } from "../../../Test";

/**
 * @class MessageMethodsPreviousMessageTest
 * @description Validates that it has to await a method of the previous message of an edit, which may be undefined.
 */
export class MessageMethodsPreviousMessageTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Message Methods Previous Message - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to await a method of the previous message of an edit, which may be undefined";
}
