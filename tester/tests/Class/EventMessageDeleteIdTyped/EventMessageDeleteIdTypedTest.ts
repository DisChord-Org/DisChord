import { Test } from "../../../Test";

/**
 * @class EventMessageDeleteIdTypedTest
 * @description It has to reject assigning the channel id of a message deleted, a text, to a number
 */
export class EventMessageDeleteIdTypedTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Event Message Delete Id Typed - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject assigning the channel id of a message deleted, a text, to a number";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "La variable 'n' se declaró con tipo 'numero' pero se le asignó un valor de tipo 'texto'";
}
