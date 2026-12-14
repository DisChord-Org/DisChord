import { Test } from "../../../Test";

/**
 * @class EventMessageDeleteOptionalTest
 * @description It has to type the message of a message deleted event as possibly undefined
 */
export class EventMessageDeleteOptionalTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Event Message Delete Optional - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to type the message of a message deleted event as possibly undefined";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "La variable 'n' se declaró con tipo 'numero' pero se le asignó un valor de tipo 'Mensaje|indefinido'";
}
