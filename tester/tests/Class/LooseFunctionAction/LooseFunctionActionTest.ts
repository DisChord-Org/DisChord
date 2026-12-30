import { Test } from "../../../Test";

/**
 * @class LooseFunctionActionTest
 * @description It has to let a function outside a handler act with the context of whoever calls it
 */
export class LooseFunctionActionTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'LooseFunctionAction - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to let a function outside a handler act with the context of whoever calls it";
}
