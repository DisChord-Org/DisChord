import { SubParser } from "../../SubParser";
import { ClassNode, ASTNode, BaseNode, DeclarationKind, Token, TokenType, TokenTypeUnion } from "../../../model/types";
import { StatementParser } from "./StatementParser";

export class ClassParser<T extends string, N extends BaseNode<T>> extends SubParser<T, N> {
    /** To identify when this parser should be used */
    static triggerToken: TokenType | undefined = TokenType.Clase;

    /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    static keywords: TokenTypeUnion<string>[] = [ TokenType.Clase, TokenType.Extiende ];

    /**
     * Parses the traditional class declaration: `clase <Nombre> [extiende <ClaseBase>] { ... }`.
     */
    public parse(): ClassNode<T, N> {
        const keyword = this.consume(TokenType.Clase);
        const id = this.declare(DeclarationKind.Class, this.consume(TokenType.IDENTIFICADOR, 'Se debe especificar el nombre de la clase'));

        let superClass: string | undefined = undefined;
        if (this.match(TokenType.Extiende)) {
            superClass = this.consume(TokenType.IDENTIFICADOR, "Se debe especificar el nombre de la clase padre").value;
        }

        return this.buildClassNode(id, superClass, keyword);
    }

    /**
     * Parses the shorthand class declaration if the upcoming tokens have its shape, and consumes
     * nothing otherwise. Disambiguates from a regular instantiation expression (`nuevo Perro("Rex")`)
     * by requiring two consecutive identifiers followed directly by `{`, a shape a call/access
     * expression can never produce.
     */
    public tryParseShorthand(): ClassNode<T, N> | null {
        const isShorthand = this.peek().type === TokenType.IDENTIFICADOR
            && this.peek('next').type === TokenType.IDENTIFICADOR
            && this.peek(this.cursor + 2)?.type === TokenType.L_BRACE;

        return isShorthand ? this.parseShorthand() : null;
    }

    /**
     * Parses the beginner-friendly shorthand class declaration: `<ClaseBase> <Nombre> { ... }`
     * (invoked after the caller has already consumed the leading `nuevo` token).
     * Equivalent to `clase <Nombre> extiende <ClaseBase> { ... }`.
     */
    private parseShorthand(): ClassNode<T, N> {
        const start = this.constructStart();
        const superClass = this.consume(TokenType.IDENTIFICADOR, "Se debe especificar el nombre de la clase base").value;
        const id = this.declare(DeclarationKind.Class, this.consume(TokenType.IDENTIFICADOR, "Se debe especificar el nombre de la nueva clase"));

        return this.buildClassNode(id, superClass, start);
    }

    /**
     * Parses the class's `{ ... }` body, shared by both the traditional and shorthand
     * declaration forms. Registering the class symbol and validating `superClass` (if any) is now
     * the Analyzer's job (`BindDeclarationsRule`) — see that class for why.
     * @param start - The token the declaration starts with: `clase`, or the `nuevo` of the shorthand.
     */
    private buildClassNode(id: string, superClass: string | undefined, start: Token<T>): ClassNode<T, N> {
        this.consume(TokenType.L_BRACE, "Al declarar una clase debes usar '{'");

        const body = this.parseBody(id);

        this.consume(TokenType.R_BRACE);

        return this.createNode<ClassNode<T, N>>({
            type: TokenType.Clase,
            id,
            superClass,
            body
        }, start);
    }

    /**
     * Parses the statements composing a class body.
     */
    private parseBody(id: string): ASTNode<T, N>[] {
        const body: ASTNode<T, N>[] = [];
        const statementParser = this.parent.get(StatementParser) as StatementParser<T, N>;

        return this.within(id, () => {
            while (this.peek().type !== TokenType.R_BRACE && !this.isAtEnd()) {
                body.push(statementParser.parse(id));
            }

            return body;
        });
    }
}
