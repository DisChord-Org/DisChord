import { Test } from "../../../Test";

/**
 * @class CatchNameDuplicatedTest
 * @description Validates that a variable declared in the `capturar` with the name of its error is rejected, since both live in the same scope.
 */
export class CatchNameDuplicatedTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Catch Name Duplicated - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject redeclaring the error inside its capturar";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Identificador duplicado: 'error' ya ha sido declarado en este ámbito.";
}
