import { Test } from "../../../Test";

/**
 * @class TryCatchAwaitTest
 * @description Validates that a call to an async function inside an `intentar` of an `@asincrono` function keeps its `await` inside the `try`, so a rejection is caught.
 */
export class TryCatchAwaitTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Try Catch Await - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to await the calls of the tried body inside the try";
}
