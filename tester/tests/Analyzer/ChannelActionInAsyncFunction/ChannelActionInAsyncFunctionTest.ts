import { Test } from "../../../Test";

/**
 * @class ChannelActionInAsyncFunctionTest
 * @description Validates that a method of a class is rejected even when it may await: only a function takes the context of whoever calls it.
 */
export class ChannelActionInAsyncFunctionTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Action In Async Function - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to throw when a channel action is used inside an @asincrono function';

    /**
     * @type {string}
     */
    public readonly expectedError: string = "solo puede usarse dentro de un comando, un evento o un componente";
}
