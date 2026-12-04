import { Test } from "../../../Test";

/**
 * @class MessageMethodsTest
 * @description Validates that it has to await the methods of a message and import the module that gives them.
 */
export class MessageMethodsTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Message Methods - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to await the methods of a message and import the module that gives them";
}
