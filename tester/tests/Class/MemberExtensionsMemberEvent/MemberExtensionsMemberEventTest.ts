import { Test } from "../../../Test";

/**
 * @class MemberExtensionsMemberEventTest
 * @description Compiles a member event that reads the member's roles, role check, boost date and boost flag.
 */
export class MemberExtensionsMemberEventTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Member Extensions Member Event - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to translate `roles` and import the member extensions for the boost data and `tieneRol`";
}
