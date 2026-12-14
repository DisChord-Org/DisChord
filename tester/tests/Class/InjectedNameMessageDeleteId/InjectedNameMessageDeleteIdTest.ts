import { Test } from "../../../Test";

/**
 * @class InjectedNameMessageDeleteIdTest
 * @description It has to reject declaring a name a message deleted event defines
 */
export class InjectedNameMessageDeleteIdTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Injected Name Message Delete Id - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject declaring a name a message deleted event defines";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "No se puede declarar 'canalId': el evento 'mensajeBorrado' ya lo define.";
}
