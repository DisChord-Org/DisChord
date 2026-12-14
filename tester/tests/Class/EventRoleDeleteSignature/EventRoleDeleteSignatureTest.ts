import { Test } from "../../../Test";

/**
 * @class EventRoleDeleteSignatureTest
 * @description It has to give a role deleted that is not cached the id of the role and expose its server id
 */
export class EventRoleDeleteSignatureTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Event Role Delete Signature - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to give a role deleted that is not cached the id of the role and expose its server id";
}
