import { SubParser } from "../../SubParser";
import { BaseNode, TokenType, TokenTypeUnion } from "../../../model/types";
import { ChordError } from "../../../../errors/ChordError";
import { ErrorLevel } from "../../../../errors/types";

/**
 * Rejects a `capturar` that starts a statement: the one that closes an `intentar` is parsed by
 * `TryParser`, so this one has no `intentar` before it.
 * @class CatchParser
 * @extends {SubParser<T, N>}
 * @template {string} T - Extensible token type string vector.
 * @template {BaseNode<T>} N - Extensible abstract syntax tree node layout.
 */
export class CatchParser<T extends string, N extends BaseNode<T>> extends SubParser<T, N> {
    /** To identify when this parser should be used */
    static triggerToken: TokenType | undefined = TokenType.Capturar;

    /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    static keywords: TokenTypeUnion<string>[] = [ TokenType.Capturar ];

    /** Its syntax goes on with a block, so `capturar {` at the start of an entry of a block reaches the error of {@link parse} (see `BDOParser`). */
    static opensBlock: boolean = true;

    /**
     * A statement that starts with `capturar`: one that belongs to no `intentar`.
     * @throws {ChordError} Always.
     */
    public parse(): never {
        throw new ChordError({
            phase: ErrorLevel.Parser,
            message: `'capturar' solo puede ir justo después del bloque de un 'intentar': intentar { ... } capturar error { ... }`,
            location: this.peek().location
        });
    }
}
