import { Test } from "../../../Test";

/**
 * @class VariableFechaDiaSemanaTest
 * @description It has to compile `Fecha.diaActual` and `Fecha.semanaActual` to their runtime helpers
 */
export class VariableFechaDiaSemanaTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Variable Fecha Dia Semana - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to compile `Fecha.diaActual` and `Fecha.semanaActual` to their runtime helpers";
}
