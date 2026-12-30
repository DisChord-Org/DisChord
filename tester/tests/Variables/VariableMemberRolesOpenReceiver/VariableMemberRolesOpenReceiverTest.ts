import { Test } from "../../../Test";

/**
 * @class VariableMemberRolesOpenReceiverTest
 * @description Compiles a `roles` read on an untyped receiver through `chordRoles`, which keeps a plain object's own field.
 */
export class VariableMemberRolesOpenReceiverTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Variable Member Roles Open Receiver - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to emit a `roles` read on an untyped receiver through the runtime helper";
}
