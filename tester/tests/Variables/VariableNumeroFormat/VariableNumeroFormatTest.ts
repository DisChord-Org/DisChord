import { Test } from "../../../Test";

/**
 * @class VariableNumeroFormatTest
 * @description Validates that `Numero.formatear` and `Numero.formatearConPuntos` compile to their runtime helpers with the matching return types.
 */
export class VariableNumeroFormatTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Variable Numero Format - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to compile variables initialized from `Numero.formatear` and `Numero.formatearConPuntos` with the matching return types";
}
