import { Test } from "../../../Test";

/**
 * @class VariableUserMemberUnknownReceiverTest
 * @description Validates that a method a class of the file declares is called through the runtime on a receiver of unknown type, which picks it over the core library member of the same name.
 */
export class VariableUserMemberUnknownReceiverTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Variable User Member Unknown Receiver - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to call a user declared method name through the runtime on a receiver of unknown type, so it wins";
}
