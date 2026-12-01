import { Test } from "../../../Test";

/**
 * @class ExportBracesTest
 * @description It has to reject exportar followed by a list between braces, which would emit invalid JavaScript
 */
export class ExportBracesTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ExportBraces - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject exportar followed by a list between braces, which would emit invalid JavaScript";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "No admite una lista entre llaves";
}
