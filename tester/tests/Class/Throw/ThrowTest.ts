import { Test } from "../../../Test";

/**
 * @class ThrowTest
 * @description It has to compile lanzar with a text, an error, an interpolated text and nuevo, leaving a method and a key called lanzar
 */
export class ThrowTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Throw - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to compile lanzar with a text, an error, an interpolated text and nuevo, leaving a method and a key called lanzar";
}
