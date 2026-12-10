import { Test } from "../../../Test";

/**
 * @class TryCatchBasicTest
 * @description Validates that an `intentar` with a named `capturar` becomes a `try`/`catch` binding the name, that the members of the error are written with their JavaScript names, and that the name may hide a variable of the enclosing scope, which is the one seen again after the block.
 */
export class TryCatchBasicTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Try Catch Basic - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to emit a try/catch that binds the error, translates its members and hides an outer variable only inside the capturar";
}
