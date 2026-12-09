import { Test } from "../../../Test";

/**
 * @class VariableCoreLibCoveragePromesaTest
 * @description Validates that it has to compile luego, capturar and finalmente as then, catch and finally, chained and without awaiting them, on a typed promise and on one of unknown type.
 */
export class VariableCoreLibCoveragePromesaTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Variable Core Lib Coverage Promesa - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to compile luego, capturar and finalmente as then, catch and finally, chained and without awaiting them, on a typed promise and on one of unknown type";
}
