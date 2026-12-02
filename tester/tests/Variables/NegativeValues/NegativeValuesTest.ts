import { Test } from "../../../Test";

/**
 * @class NegativeValuesTest
 * @description Validates the negation written as `-x` or `menos x`: numbers, names, groups, the base of `exp`, block properties and a `rango`.
 */
export class NegativeValuesTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Negative Values - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to compile a negation written with '-' or 'menos' into valid JavaScript";
}
