import { Test } from "../../../Test";

/**
 * @class NamedArgumentBeforePositionalTest
 * @description It has to throw with a positional argument after a named one
 */
export class NamedArgumentBeforePositionalTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'NamedArgumentBeforePositional - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw with a positional argument after a named one";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "van antes que los que llevan nombre";
}
