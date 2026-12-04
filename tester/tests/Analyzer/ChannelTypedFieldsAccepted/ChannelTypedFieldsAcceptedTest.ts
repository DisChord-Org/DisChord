import { Test } from "../../../Test";

/**
 * @class ChannelTypedFieldsAcceptedTest
 * @description Validates that it has to accept the fields of the channel blocks whose type fits or may fit: channels read with obtener canal, numbers as the names searched for, optional options, members of canal and values of unknown type.
 */
export class ChannelTypedFieldsAcceptedTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channel Typed Fields Accepted - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to accept the fields of the channel blocks whose type fits or may fit: channels read with obtener canal, numbers as the names searched for, optional options, members of canal and values of unknown type";
}
