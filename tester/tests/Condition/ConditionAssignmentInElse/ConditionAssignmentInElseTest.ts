import { Test } from "../../../Test";

/**
 * @class ConditionAssignmentInElseTest
 * @description It has to reject an assignment as the condition of an ademas si
 */
export class ConditionAssignmentInElseTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ConditionAssignmentInElse - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an assignment as the condition of an ademas si";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "La condición de 'si' es una asignación";
}
