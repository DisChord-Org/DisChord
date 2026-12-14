import { Test } from "../../../Test";

/**
 * @class EventReadyOnceTest
 * @description It has to run the ready event only the first time, not once per shard or identify
 */
export class EventReadyOnceTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Event Ready Once - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to run the ready event only the first time, not once per shard or identify";
}
