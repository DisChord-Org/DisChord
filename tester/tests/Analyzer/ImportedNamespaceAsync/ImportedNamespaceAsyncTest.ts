import { Test } from "../../../Test";

/**
 * @class ImportedNamespaceAsyncTest
 * @description It has to throw when an async function of a module imported without braces is called from a function that is not async
 */
export class ImportedNamespaceAsyncTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ImportedNamespaceAsync - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to throw when an async function of a module imported without braces is called from a function that is not async";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Se llama a la función asíncrona 'cargar'";
}
