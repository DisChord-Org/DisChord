import { ASTNode, BaseNode, LiteralNode, NoUnaryNode, TokenType, TokenTypeUnion, UnaryNode } from "../../../model/types";
import { SubParser } from "../../SubParser";
import { AccessParser } from "./AccessParser";

export class UnaryParser<T extends string, N extends BaseNode<T>> extends SubParser<T, N> {
    /** To identify when this parser should be used */
    static triggerToken: TokenType | undefined;

   /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    static keywords: TokenTypeUnion<string>[] = [ TokenType.No, TokenType.TIPO ];

    /**
     * Entry point for the SubParser.
     * Consumes the unary operators.
     */
    public parse(): ASTNode<T, N> {
        const token = this.peek();

        if (token.type === TokenType.No) {
            this.consume(TokenType.No);
            const argument = this.parse();
            return this.createNode<NoUnaryNode<T, N>>({
                type: TokenType.NO_UNARIO,
                operator: TokenType.No,
                object: argument
            });
        }

        if (token.type === TokenType.TIPO) {
            this.consume(TokenType.TIPO);
            const argument = this.parse();
            return this.createNode<UnaryNode<T, N>>({
                type: TokenType.UNARIO,
                operator: TokenType.TIPO,
                object: argument
            });
        }

        // `-x` and `menos x`: the lexer reads `-` and `menos` as the same token
        if (token.type === TokenType.Menos) {
            this.consume(TokenType.Menos);
            return this.negate(this.parse());
        }

        return this.parent.get(AccessParser).parse();
    }

    /**
     * The negation of an expression. A number becomes a negative literal, so every check that reads
     * literals (ranges, limits) sees its sign; anything else is a unary operation.
     * @private
     */
    private negate (argument: ASTNode<T, N>): ASTNode<T, N> {
        const literal = argument as LiteralNode<T>;

        if (argument.type === TokenType.LITERAL && typeof literal.value === 'number') {
            return this.createNode<LiteralNode<T>>({
                type: TokenType.LITERAL,
                value: -literal.value,
                raw: `-${literal.raw}`
            });
        }

        return this.createNode<UnaryNode<T, N>>({
            type: TokenType.UNARIO,
            operator: TokenType.Menos,
            object: argument
        });
    }
}