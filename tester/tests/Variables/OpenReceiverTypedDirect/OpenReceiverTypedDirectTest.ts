import { Test } from "../../../Test";

/**
 * @class OpenReceiverTypedDirectTest
 * @description Pins which calls go through the runtime: those on an untyped receiver, and on a union of a class of
 * the file with a core library one. A receiver of known type is called directly, and a field assigned keeps its name.
 */
export class OpenReceiverTypedDirectTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Open Receiver Typed Direct - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to call through the runtime only where the receiver is not known';
}
