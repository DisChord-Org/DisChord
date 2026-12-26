import { SubParser } from "../../SubParser";
import { ASTNode, BaseNode, TokenType, TokenTypeUnion, ThrowNode } from "../../../model/types";
import { ExpressionParser } from "../Expressions/ExpressionParser";

/**
 * Parses `lanzar <error or message>`.
 * @class ThrowParser
 * @extends {SubParser<T, N>}
 * @template {string} T - Extensible token type string vector.
 * @template {BaseNode<T>} N - Extensible abstract syntax tree node layout.
 */
export class ThrowParser<T extends string, N extends BaseNode<T>> extends SubParser<T, N> {
    /** To identify when this parser should be used */
    static triggerToken: TokenType | undefined = TokenType.Lanzar;

    /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    static keywords: TokenTypeUnion<string>[] = [ TokenType.Lanzar ];

    /** It is not a key of a block that runs code, even with a plain value behind: `lanzar 404` (see `BDOParser`). */
    static isCodeWithValue: boolean = true;

    public parse(): ThrowNode<T, N> {
        const keyword = this.consume(TokenType.Lanzar);
        const next = this.peek();

        if (next.type === TokenType.R_BRACE || next.type === TokenType.EOF || next.location.line > keyword.end.line) {
            this.fail(`Después de 'lanzar' va el error o su mensaje: lanzar "no hay saldo"`, keyword);
        }

        const object: ASTNode<T, N> = this.parent.get(ExpressionParser).parse();

        return this.createNode<ThrowNode<T, N>>({
            type: TokenType.LANZAMIENTO,
            object
        }, keyword);
    }
}
