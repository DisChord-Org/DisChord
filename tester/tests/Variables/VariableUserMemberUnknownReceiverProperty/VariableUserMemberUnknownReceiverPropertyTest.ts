import { Test } from "../../../Test";

/**
 * @class VariableUserMemberUnknownReceiverPropertyTest
 * @description Validates that a property a class of the file declares is read through the runtime on a receiver of unknown type, so it wins, the same as a method.
 */
export class VariableUserMemberUnknownReceiverPropertyTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Variable User Member Unknown Receiver Property - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to read a user declared property name through the runtime on a receiver of unknown type, so it wins";
}
