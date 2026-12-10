import { BaseNode } from "../model/types";
import { DelegateRegistry } from "../DelegateRegistry";
import { Parser } from "./Parser";
import { SubParser } from "./SubParser";

/**
 * @class ParserContext
 * @description Dependency injection container and registry for SubParsers (see `DelegateRegistry`).
 * When extended by a Parser, it manages grammar rule lifecycles and 
 * automatically injects the parent parser reference into new instances.
 * @template {string} T - Extensible token type string vector.
 * @template {BaseNode<T>} N - Extensible abstract syntax tree node layout.
 */
export class ParserContext<T extends string, N extends BaseNode<T>> extends DelegateRegistry<Parser<T, N>, SubParser<T, N>> {
    constructor () {
        super('ParserContext');
    }
}