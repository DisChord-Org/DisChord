import { SubParser } from "../../SubParser";
import { ASTNode, BaseNode, LiteralNode, LiteralTokens, TokenType, TokenTypeUnion } from "../../../model/types";

export class LiteralParser<T extends string, N extends BaseNode<T>> extends SubParser<T, N> {
    /** To identify when this parser should be used */
    static triggerToken: TokenType | undefined;

   /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    static keywords: TokenTypeUnion<string>[] = [ TokenType.Verdadero, TokenType.Falso, TokenType.Indefinido ];
    
    public parse(): ASTNode<T, N> {

        const token = this.consume([ ...LiteralTokens ], `Se esperaba un literal (número, texto, booleano o indefinido)`);

        let value: boolean | number | string | undefined = token.value;

        switch (token.type) {
            case TokenType.BOOLEANO:
                value = token.value === TokenType.Verdadero;
                break;
            case TokenType.NUMERO:
                value = Number(token.value);
                break;
            case TokenType.BIGINT:
                value = Number(token.value.slice(0, -1));
                break;
            case TokenType.Indefinido:
                value = undefined;
                break;
        }

        return this.createNode<LiteralNode<T>>({
            type: TokenType.LITERAL,
            value,
            raw: token.value
        }, token);
    }
}