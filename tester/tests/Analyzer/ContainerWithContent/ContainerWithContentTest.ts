import { Test } from "../../../Test";

/**
 * @class ContainerWithContentTest
 * @description It has to reject a content beside a container
 */
export class ContainerWithContentTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'ContainerWithContent - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a content beside a container";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "no admite 'contenido'";
}
