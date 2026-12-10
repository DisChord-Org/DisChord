import { Test } from "../../../Test";

/**
 * @class ErrorClassMembersTest
 * @description Validates that `nuevo Error(...)` creates a value of the `Error` class, typed by it, whose members are written with their JavaScript names, and that a field called like them on a value of unknown type is left as written.
 */
export class ErrorClassMembersTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Error Class Members - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to translate the members of an Error only on a value typed as one";
}
