import { Test } from "../../../Test";

/**
 * @class VariableEmbedOpenReceiversTest
 * @description Compiles `embeds` and `url` reads on untyped receivers through `chordEmbeds` and `chordUrl`, which keep a plain object's own fields.
 */
export class VariableEmbedOpenReceiversTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Variable Embed Open Receivers - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to emit embeds and url reads on untyped receivers through the runtime helpers";
}
