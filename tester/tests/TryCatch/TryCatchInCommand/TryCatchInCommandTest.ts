import { Test } from "../../../Test";

/**
 * @class TryCatchInCommandTest
 * @description Validates that an `intentar` as the first statement of a command is code and not a property of its block, and that the Discord actions and messages inside both blocks are awaited inside the `try`.
 */
export class TryCatchInCommandTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Try Catch In Command - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to emit a try/catch with the awaited actions of a command";
}
