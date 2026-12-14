import { Test } from "../../../Test";

/**
 * @class MemberAccessUserHomonymTest
 * @description Pins that on an untyped receiver a call goes through the runtime, so a member the file declares wins over the core library one of the same name.
 */
export class MemberAccessUserHomonymTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Member Access User Homonym - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to let a member declared by the user win at run time on a receiver of unknown type";
}
