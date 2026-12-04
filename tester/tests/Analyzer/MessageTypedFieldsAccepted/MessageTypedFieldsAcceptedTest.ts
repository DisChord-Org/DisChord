import { Test } from "../../../Test";

/**
 * @class MessageTypedFieldsAcceptedTest
 * @description Validates that it has to accept the fields of a message, its buttons, its collector and a command whose type fits or may fit: optional options, variables of type cualquiera, interpolated texts, values of unknown type and emoji blocks.
 */
export class MessageTypedFieldsAcceptedTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Message Typed Fields Accepted - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to accept the fields of a message, its buttons, its collector and a command whose type fits or may fit: optional options, variables of type cualquiera, interpolated texts, values of unknown type and emoji blocks";
}
