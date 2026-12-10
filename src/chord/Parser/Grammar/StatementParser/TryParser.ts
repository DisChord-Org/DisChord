import { SubParser } from "../../SubParser";
import { BaseNode, CatchNode, DeclarationKind, TokenType, TokenTypeUnion, TryNode } from "../../../model/types";

/**
 * Parses `intentar { ... } capturar error { ... }`, the `capturar` included (like `ConditionParser`
 * does with its `sino`). The `capturar` is required: an `intentar` alone would be a `try` without
 * `catch`, which JavaScript rejects. A `capturar` anywhere else is rejected by `CatchParser`.
 * @class TryParser
 * @extends {SubParser<T, N>}
 * @template {string} T - Extensible token type string vector.
 * @template {BaseNode<T>} N - Extensible abstract syntax tree node layout.
 */
export class TryParser<T extends string, N extends BaseNode<T>> extends SubParser<T, N> {
    /** To identify when this parser should be used */
    static triggerToken: TokenType | undefined = TokenType.Intentar;

    /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    static keywords: TokenTypeUnion<string>[] = [ TokenType.Intentar ];

    /** Its syntax goes on with a block, so `intentar {` at the start of an entry of a block is code (see `BDOParser`). */
    static opensBlock: boolean = true;

    public parse(): TryNode<T, N> {
        const keyword = this.consume(TokenType.Intentar);
        const body = this.parseBlockBody();

        const handler = this.parseHandler();

        return this.createNode<TryNode<T, N>>({
            type: TokenType.INTENTO,
            body,
            handler
        }, keyword);
    }

    /**
     * Parses the `capturar` right after the block of the `intentar`. The name of the error is optional
     * and is written without parentheses.
     * @returns {CatchNode<T, N>} The clause, with the name of the error if one was written.
     * @throws {ChordError} If the `capturar` is missing, or what follows it is neither a name nor the block.
     * @private
     */
    private parseHandler(): CatchNode<T, N> {
        const keyword = this.consume(TokenType.Capturar, `Falta 'capturar' después del bloque de 'intentar': intentar { ... } capturar error { ... }`);

        const param = this.peek().type === TokenType.L_BRACE
            ? undefined
            : this.declare(DeclarationKind.Variable, this.consume(TokenType.IDENTIFICADOR, `Después de 'capturar' va el nombre del error, sin paréntesis, o directamente el bloque '{'`));

        const body = this.parseBlockBody();

        return this.createNode<CatchNode<T, N>>({
            type: TokenType.CAPTURA,
            param,
            body
        }, keyword);
    }
}
