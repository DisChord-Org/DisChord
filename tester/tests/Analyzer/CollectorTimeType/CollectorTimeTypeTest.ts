import { Test } from "../../../Test";

/**
 * @class CollectorTimeTypeTest
 * @description Validates that it has to reject a text as the time of a collector.
 */
export class CollectorTimeTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Collector Time Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a text as the time of a collector";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'recolector' espera un valor de tipo 'numero' en 'tiempo', se recibió 'texto'";
}
