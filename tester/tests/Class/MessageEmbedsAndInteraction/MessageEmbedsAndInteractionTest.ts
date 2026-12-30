import { Test } from "../../../Test";

/**
 * @class MessageEmbedsAndInteractionTest
 * @description Compiles a message event that reads its date, the user of its interaction and its embeds with their Spanish fields.
 */
export class MessageEmbedsAndInteractionTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Message Embeds And Interaction - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to read a message's date, interaction user and embeds with their range of types";
}
