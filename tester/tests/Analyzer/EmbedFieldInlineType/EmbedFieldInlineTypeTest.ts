import { Test } from "../../../Test";

/**
 * @class EmbedFieldInlineTypeTest
 * @description Validates that it has to reject a number as the lineado of an embed field.
 */
export class EmbedFieldInlineTypeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Embed Field Inline Type - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a number as the lineado of an embed field";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "'campo' espera un valor de tipo 'booleano' en 'lineado', se recibió 'numero'";
}
