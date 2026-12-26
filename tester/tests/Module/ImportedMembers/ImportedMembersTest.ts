import { Test } from "../../../Test";

/**
 * @class ImportedMembersTest
 * @description It has to name the arguments of imported classes and imports without braces, await their async ones and whatever reaches a module of Node
 */
export class ImportedMembersTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ImportedMembers - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to name the arguments of imported classes and imports without braces, await their async ones and whatever reaches a module of Node";
}
