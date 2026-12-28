import { Test } from "../../../Test";

/**
 * @class BuilderNameTakenTest
 * @description It has to reject a declaration that takes the name of an imported builder
 */
export class BuilderNameTakenTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'BuilderNameTaken - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a declaration that takes the name of an imported builder";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El nombre 'Modal' lo usa DisChord";
}
