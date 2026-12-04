import { Test } from "../../../Test";

/**
 * @class EmbedFieldMissingDescriptionTest
 * @description It has to reject an embed field without a description
 */
export class EmbedFieldMissingDescriptionTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Embed Field Missing Description - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject an embed field without a description";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El campo requiere una propiedad 'descripcion'";
}
