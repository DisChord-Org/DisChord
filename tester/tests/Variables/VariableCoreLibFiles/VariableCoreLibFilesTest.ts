import { Test } from "../../../Test";

/**
 * @class VariableCoreLibFilesTest
 * @description Validates that `Archivo` and `Directorio` compile, are typed by their declared return type, are awaited, and make the generated file import only the runtime helpers it uses.
 */
export class VariableCoreLibFilesTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Variable Core Lib Files - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to compile the file and directory helpers, awaited, and import only the ones the file uses";
}
