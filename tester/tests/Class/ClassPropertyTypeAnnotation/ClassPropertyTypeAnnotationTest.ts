import { Test } from "../../../Test";

/**
 * @class ClassPropertyTypeAnnotationTest
 * @description `tipo` is not part of `prop`: it has to say so, not read it as an expression.
 */
export class ClassPropertyTypeAnnotationTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Class Property Type Annotation - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to reject a type annotation on a property and say how to write it";

    /**
     * @type {string}
     */
    public readonly expectedError: string = "Las propiedades no admiten 'tipo': escribe 'prop abierto es <valor>' (o 'prop abierto', sin valor)";
}
