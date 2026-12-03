import { SubParser } from "../../SubParser";
import { ConditionNode, ASTNode, BaseNode, TokenType, TokenTypeUnion } from "../../../model/types";
import { ExpressionParser } from "../Expressions/ExpressionParser";

export class ConditionParser<T extends string, N extends BaseNode<T>> extends SubParser<T, N> {
    /** To identify when this parser should be used */
    static triggerToken: TokenType | undefined = TokenType.Si;

    /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    static keywords: TokenTypeUnion<string>[] = [ TokenType.Si, TokenType.Ademas, TokenType.Sino ];

    public parse(): ConditionNode<T, N> {
        const keyword = this.consume(TokenType.Si);

        this.consume(TokenType.L_PAREN, `Después de 'si' se debe abrir una expresión con '(' para especificar la condición.`);
        const test = this.parent.get(ExpressionParser).parse();
        this.consume(TokenType.R_PAREN);

        const consequent: ASTNode<T, N>[] = this.parseBlockBody();

        let alternate: ConditionNode<T, N>['alternate'] = undefined;

        if (this.match(TokenType.Ademas)) {
            alternate = this.parse();
        } else if (this.match(TokenType.Sino)) {
            alternate = this.parseBlockBody();
        }

        return this.createNode<ConditionNode<T, N>>({
            type: TokenType.CONDICION,
            test,
            consequent,
            alternate
        }, keyword);
    }
}