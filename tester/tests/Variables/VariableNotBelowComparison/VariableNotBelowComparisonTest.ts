import { Test } from "../../../Test";

/**
 * @class VariableNotBelowComparisonTest
 * @description Validates that a leading `no` negates the whole comparison, that `y`/`o` stay outside it, and that
 * parentheses or a `no` further inside an expression still negate only their operand.
 */
export class VariableNotBelowComparisonTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Variable Not Below Comparison - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to negate the whole comparison after a leading 'no'";
}
