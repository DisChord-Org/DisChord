import { ASTNode, AccessNode, AccessNodeByIndex, BaseNode, CallNode, TokenType, TokenTypeUnion } from "../../../model/types";
import { AssignmentParser } from "./AssignmentParser";
import { SubParser } from "../../SubParser";
import { PrimaryParser } from "../PrimaryParser/PrimaryParser";

export class AccessParser<T extends string, N extends BaseNode<T>> extends SubParser<T, N> {
    /** To identify when this parser should be used */
    static triggerToken: TokenType | undefined;

    /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    static keywords: TokenTypeUnion<string>[] = [];

    public parse(startNode?: ASTNode<T, N>): ASTNode<T, N> {
        let node = startNode || this.parent.get(PrimaryParser).parse();

        while (true) {
            const next = this.peek();

            if (next.type === TokenType.Punto) {
                this.consume(TokenType.Punto);
                const property = this.consume(TokenType.IDENTIFICADOR, `Se esperaba un nombre tras '.'`);
                node = this.createNode<AccessNode<T, N>>({
                    type: TokenType.ACCESO,
                    object: node,
                    property: property.value
                }, node);

                continue;
            }

            if (next.type === TokenType.L_SQUARE) {
                this.consume(TokenType.L_SQUARE);
                const index = this.parent.get(AssignmentParser).parse();
                this.consume(TokenType.R_SQUARE);

                node = this.createNode<AccessNodeByIndex<T, N>>({
                    type: TokenType.ACCESO_POR_INDICE,
                    object: node,
                    index
                }, node);

                continue;
            }

            if (next.type === TokenType.L_PAREN) {
                this.consume(TokenType.L_PAREN);
                const args: ASTNode<T, N>[] = [];
                const names: (string | undefined)[] = [];

                this.parseDelimited(TokenType.R_PAREN, () => {
                    const isNamed = this.peek().type === TokenType.IDENTIFICADOR && this.peek('next').type === TokenType.Es;

                    names.push(isNamed ? this.consume(TokenType.IDENTIFICADOR).value : undefined);
                    if (isNamed) this.consume(TokenType.Es);

                    args.push(this.parent.get(AssignmentParser).parse());
                });

                this.consume(TokenType.R_PAREN);
                node = this.createNode<CallNode<T, N>>({
                    type: TokenType.LLAMADA,
                    object: node,
                    params: args,
                    ...(names.some(name => name !== undefined) && { paramNames: names })
                }, node);
                continue;
            }

            break;
        }

        return node;
    }
}
