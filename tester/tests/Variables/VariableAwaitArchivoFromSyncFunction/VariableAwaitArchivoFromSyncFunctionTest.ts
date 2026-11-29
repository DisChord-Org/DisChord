import { Test } from "../../../Test";

/**
 * @class VariableAwaitArchivoFromSyncFunctionTest
 * @description Validates that `Archivo.leer`, which is async, called from a function that is not async is rejected.
 */
export class VariableAwaitArchivoFromSyncFunctionTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Variable Await Archivo From Sync Function - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject calling Archivo.leer from a non-async function";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Se llama a la función asíncrona 'leer' desde una función que no es asíncrona";
}
