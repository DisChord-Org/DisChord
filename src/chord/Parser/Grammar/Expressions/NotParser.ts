import { ASTNode, BaseNode, NoUnaryNode, TokenType, TokenTypeUnion } from "../../../model/types";
import { SubParser } from "../../SubParser";
import { ComparisionParser } from "./ComparisionParser";

export class NotParser<T extends string, N extends BaseNode<T>> extends SubParser<T, N> {
    /** To identify when this parser should be used */
    static triggerToken: TokenType | undefined;

    /**
     * Collection of reserved keywords this specific sub-parser registers (`no` belongs to `UnaryParser`)
     */
    static keywords: TokenTypeUnion<string>[] = [];

    /**
     * A leading `no` negates the whole comparison: `no x igual 3` is `no (x igual 3)`, while `y` and `o` stay outside.
     * A `no` further inside an expression (`x igual no y`) is read by `UnaryParser` and binds to its operand only.
     */
    public parse(): ASTNode<T, N> {
        const token = this.peek();

        if (token.type !== TokenType.No) return this.parent.get(ComparisionParser).parse();

        this.consume(TokenType.No);

        return this.createNode<NoUnaryNode<T, N>>({
            type: TokenType.NO_UNARIO,
            operator: TokenType.No,
            object: this.parse()
        }, token);
    }
}
