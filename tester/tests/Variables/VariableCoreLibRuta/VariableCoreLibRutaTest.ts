import { Test } from "../../../Test";

/**
 * @class VariableCoreLibRutaTest
 * @description Validates that `Ruta` compiles, is typed by its declared return type, is not awaited (it is synchronous), and makes the generated file import only the runtime helpers it uses.
 */
export class VariableCoreLibRutaTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Variable Core Lib Ruta - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to compile the path helpers, synchronous, and import only the ones the file uses";
}
