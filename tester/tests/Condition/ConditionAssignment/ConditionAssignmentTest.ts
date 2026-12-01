import { Test } from "../../../Test";

/**
 * @class ConditionAssignmentTest
 * @description It has to reject an assignment as the condition of a si
 */
export class ConditionAssignmentTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ConditionAssignment - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an assignment as the condition of a si";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "La condición de 'si' es una asignación";
}
