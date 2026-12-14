import { Test } from "../../../Test";

/**
 * @class MemberAccessUntypedCallAndFieldTest
 * @description Pins that a call on an untyped receiver goes through the runtime while a field read is left as written.
 */
export class MemberAccessUntypedCallAndFieldTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Member Access Untyped Call And Field - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to call through the runtime and keep the field name";
}
