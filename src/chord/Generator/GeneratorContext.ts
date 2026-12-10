import { Generator } from "./Generator";
import { BaseNode } from "../model/types";
import { SubGenerator } from "./SubGenerator";
import { DelegateRegistry } from "../DelegateRegistry";

/**
 * Isolated Context Lifecycle Manager for the Code Generation Phase.
 * Acts as an internal IoC container for structural AST node processors (see `DelegateRegistry`).
 */
export class GeneratorContext<T extends string, N extends BaseNode<T>> extends DelegateRegistry<Generator<T, N>, SubGenerator<T, N>> {
    constructor () {
        super('GeneratorContext');
    }
}