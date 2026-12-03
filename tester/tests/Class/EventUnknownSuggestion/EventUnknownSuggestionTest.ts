import { Test } from "../../../Test";

/**
 * @class EventUnknownSuggestionTest
 * @description Validates that a misspelled event is reported as such, with a suggestion, and not as the names its body uses being undeclared.
 */
export class EventUnknownSuggestionTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Event Unknown Suggestion - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to say the event does not exist and suggest the right one before reporting undeclared names";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "El evento 'MensajeCreado' no existe. ¿Querías decir 'mensajeCreado'?";
}
