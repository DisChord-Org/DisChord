import { Test } from "../../../Test";

/**
 * @class ComponentAsBotTest
 * @description It has to let a component act without asking whoever pressed for permissions
 */
export class ComponentAsBotTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ComponentAsBot - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to let a component act without asking whoever pressed for permissions";
}
