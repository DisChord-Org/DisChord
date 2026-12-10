import { ChordError } from "../../../errors/ChordError";
import { ErrorLevel } from "../../../errors/types";
import { ASTNode, BaseNode, isBinaryOperator, isLiteralToken, ODBMode, ODBNode, Token, TokenType, TokenTypeUnion } from "../../model/types";
import { SubParser, SubParserClass } from "../SubParser";
import { ExpressionParser } from "./Expressions/ExpressionParser";

/**
 * Specialized SubParser for Object Data Blocks (BDO).
 */
export class BDOParser<T extends string, N extends BaseNode<T>> extends SubParser<T, N> {
    /** To identify when this parser should be used */
    static triggerToken: TokenType | undefined = TokenType.L_BRACE;

    /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    static keywords: TokenTypeUnion<string>[] = [];

    /** The brackets that close a nested value, and the ones that open it. */
    private static readonly CLOSERS: readonly string[] = [ TokenType.R_PAREN, TokenType.R_SQUARE, TokenType.R_BRACE ];
    private static readonly OPENERS: readonly string[] = [ TokenType.L_PAREN, TokenType.L_SQUARE, TokenType.L_BRACE ];

    /** Statement starters `StatementParser` handles by context and `PrimaryParser` (`nuevo`), which no sub-parser is triggered by. */
    private static readonly STATEMENTS_BY_CONTEXT: readonly string[] = [ TokenType.Funcion, TokenType.Prop, TokenType.Decorador, TokenType.Nuevo ];

    /**
     * Stores the mode for the next parsing operation. 
     * Defaults to Simple but can be upgraded to Intelligent via decorators.
     */
    private nextMode: ODBMode = ODBMode.Simple;

    /**
     * Configures the behavior mode for the upcoming ODB parsing.
     * @param mode - The ODBMode to apply (Simple or Intelligent).
     * @returns The current instance for method chaining.
     */
    public setMode (mode: ODBMode): this {
        this.nextMode = mode;
        return this;
    }

    /**
     * Entry point for the SubParser.
     * Consumes the BDO, generates the node, and resets the configuration mode.
     */
    public parse(): ASTNode<T, N> {
        const node = this.parseODB(this.nextMode);
        this.nextMode = ODBMode.Simple;
        return node;
    }

    /**
     * Main ODB parsing logic. A block has up to two parts: its **properties**, one `clave valor`
     * after another with no separator, and its **code**, which starts at the first entry that is
     * code and runs to the closing brace. A block with code is an intelligent one
     * (`ODBMode.Intelligent`).
     *
     * What is code is decided by the shape of the entry (`looksLikeProperty`), and once properties
     * exist an empty line must come before the first piece of code. An empty line followed by
     * another property does not start the code: properties may be grouped. A word is a property
     * key whatever it is (`si`, `clase`, `tipo`...), so a reserved word can name one.
     *
     * Properties and statements are separated by line breaks; a `;` is not written (the lexer rejects it).
     * The parser itself closes an entry at its line break with a `;` of its own (see `endEntryAtLineBreak`).
     * @param mode - Mode requested by the caller; a block with code is intelligent whatever it was.
     * @returns A constructed ODBNode containing properties (blocks) and logic (body).
     * @throws {ChordError} If code follows the properties without an empty line in between.
     */
    private parseODB(mode: ODBMode = ODBMode.Simple): ODBNode<T, N> {
        const open = this.consume(TokenType.L_BRACE);

        const blocks: Record<string, ASTNode<T, N>> = {};
        const body: ASTNode<T, N>[] = [];
        let inProperties = true;

        while (this.peek().type !== TokenType.R_BRACE) {
            this.assertNotAtEndOfFile();

            if (inProperties) {
                if (this.looksLikeProperty()) {
                    this.parseProperty(blocks);
                    continue;
                }

                this.assertBlankLineBeforeCode(blocks);
                inProperties = false;
            }

            const statement = this.parent.parseStatement();
            if (statement) body.push(statement);
        }

        this.consume(TokenType.R_BRACE);

        return this.createNode<ODBNode<T, N>>({
            type: TokenType.BDO,
            mode: mode === ODBMode.Intelligent || body.length > 0 ? ODBMode.Intelligent : ODBMode.Simple,
            blocks,
            body
        }, open);
    }

    /** @throws {ChordError} If the file ends before the block is closed. */
    private assertNotAtEndOfFile (): void {
        if (this.peek().type !== TokenType.EOF) return;

        throw new ChordError({
            phase: ErrorLevel.Parser,
            message: "Falta '}' para cerrar el bloque",
            location: this.peek().location
        });
    }

    /** @throws {ChordError} If the block has properties and the code that follows them is not set apart by an empty line. */
    private assertBlankLineBeforeCode (blocks: Record<string, ASTNode<T, N>>): void {
        const token = this.peek();
        if (Object.keys(blocks).length === 0 || token.blankLineBefore) return;

        // on the line of the last property it is not code that lacks the blank line, it is a stray value
        let last = this.cursor - 1;
        while (last > 0 && this.peek(last).type === TokenType.SEPARADOR) last--;

        const sameLine = this.peek(last).end.line === token.location.line;

        throw new ChordError({
            phase: ErrorLevel.Parser,
            message: sameLine
                ? `Sobra '${token.value}': una propiedad se escribe como 'clave valor' y la siguiente va en otra línea`
                : 'Separa el código de las propiedades con una línea en blanco',
            location: token.location
        });
    }

    /**
     * Parses one `clave valor` property into `blocks`.
     * @throws {ChordError} If the block already has a property with that key.
     * @private
     */
    private parseProperty (blocks: Record<string, ASTNode<T, N>>): void {
        const keyToken = this.consume(this.peek().type);
        const key = keyToken.value;

        if (Object.prototype.hasOwnProperty.call(blocks, key)) throw new ChordError({
            phase: ErrorLevel.Parser,
            message: `La propiedad '${key}' está repetida en el bloque`,
            location: keyToken.location
        });

        this.endEntryAtLineBreak();
        blocks[key] = this.parent.get(ExpressionParser).parse();

        if (this.peek().type === TokenType.SEPARADOR) this.consume(TokenType.SEPARADOR);
    }

    /**
     * A property ends where its line ends, unless a bracket is still open or the line does not end
     * in an operator that asks for more: the next line is another entry, whatever word it starts
     * with. Without this, `y`, `o`, `mas`... at the start of the next entry (a key called `y`) would be
     * taken as the operator of the previous value (`x 1` then `y 2` read as `x: 1 y 2`). It closes the
     * entry by inserting a `;` ahead of the first token of the next line, the one the grammar already
     * accepts after a property. A value that spans lines goes between brackets, or breaks after an
     * operator.
     * @private
     */
    private endEntryAtLineBreak (): void {
        const start = this.cursor;
        let depth = 0;

        for (let index = start; ; index++) {
            const token = this.peek(index);
            if (!token || token.type === TokenType.EOF) return;

            const closes = BDOParser.CLOSERS.includes(token.type);

            // a bracket that closes the block, or a separator already written: the entry ends there
            if (depth === 0 && (closes || token.type === TokenType.SEPARADOR)) return;

            if (depth === 0 && index > start) {
                const previous = this.peek(index - 1);
                const startsLine = token.location.line > previous.end.line;

                if (startsLine && !this.asksForMore(previous.type)) {
                    this.parent.stream.insertToken(index, { type: TokenType.SEPARADOR, value: ';', location: token.location, end: token.location });
                    return;
                }
            }

            if (BDOParser.OPENERS.includes(token.type)) depth++;
            if (closes) depth--;
        }
    }

    /**
     * Whether a token of this type, at the end of a line, leaves its expression waiting for more:
     * a binary operator, a comma, a dot.
     * @private
     */
    private asksForMore (type: string): boolean {
        return isBinaryOperator(type) || type === TokenType.COMA || type === TokenType.Punto;
    }

    /**
     * Whether the entry about to be read is a property: a word followed by what can only be its
     * value. It is code instead when the word is followed by what continues an expression or a
     * statement (`consola.imprimir`, `f(x)`, `x es 1`, `lista[0]`, `a mas b`), when it is the
     * start of a statement of the dialect (`enviar mensaje {`), when nothing
     * follows it, or when it starts a statement (`var`, `si`, `funcion`...) and what follows is
     * not a plain value (`si 1` is a property, `si (x)` is not). A block is not a plain value after
     * a statement whose syntax goes on with one (`SubParserClass.opensBlock`: `intentar { ... }` is code,
     * `intentar 1` a property).
     * @private
     */
    private looksLikeProperty (): boolean {
        const word = this.peek();
        const next = this.peek('next');

        if (!this.isWord(word)) return false;
        if (next.type === TokenType.R_BRACE || next.type === TokenType.EOF) return false;
        if (next.type === TokenType.Punto || next.type === TokenType.Es) return false;
        if (isBinaryOperator(next.type) && !this.startsNegativeValue(word, next)) return false;

        if (this.isWord(next) && this.peek(this.cursor + 2).type === TokenType.L_BRACE) return false;

        const touching = next.location.line === word.end.line && next.location.column === word.end.column;
        if (touching && (next.type === TokenType.L_PAREN || next.type === TokenType.L_SQUARE)) return false;

        if (next.type === TokenType.L_BRACE && this.opensBlock(word.type)) return false;
        if (this.startsStatement(word.type)) return this.isPlainValue(next.type);

        return true;
    }

    /**
     * Whether a `-` after a key is the sign of its value (`limite -5`) and not a subtraction: it is apart
     * from the key and stuck to what follows. `a - 5` and `a menos 5` stay code.
     * @private
     */
    private startsNegativeValue (word: Token<T>, sign: Token<T>): boolean {
        if (sign.value !== '-' || sign.location.line !== word.end.line || sign.location.column <= word.end.column) return false;

        const value = this.peek(this.cursor + 2);

        return value.location.line === sign.end.line && value.location.column === sign.end.column;
    }

    /**
     * Whether a token of this type begins a statement: one a sub-parser is triggered by (`var`,
     * `si`, `para`...), or one `StatementParser` handles by context (`funcion`, `prop`, a decorator)
     * or `PrimaryParser` does (`nuevo`).
     * @private
     */
    private startsStatement (type: string): boolean {
        return BDOParser.STATEMENTS_BY_CONTEXT.includes(type) || this.parent.getChordSubParserByToken(type as TokenTypeUnion<T>) !== undefined;
    }

    /**
     * Whether a token of this type begins a statement whose syntax goes on with a block: the sub-parser
     * it triggers says so (`SubParserClass.opensBlock`).
     * @private
     */
    private opensBlock (type: string): boolean {
        const subParser = this.parent.getChordSubParserByToken(type as TokenTypeUnion<T>);

        return (subParser?.constructor as SubParserClass<T, N> | undefined)?.opensBlock === true;
    }

    /**
     * Whether a token of this type is a plain value (a literal, a list or a block), the only
     * thing that makes a statement keyword a property key (`si 1`).
     * @private
     */
    private isPlainValue (type: string): boolean {
        return isLiteralToken(type) || type === TokenType.L_SQUARE || type === TokenType.L_BRACE;
    }

    /**
     * Whether a token is a word: a letter-initial name, reserved or not, and not a literal.
     * @private
     */
    private isWord (token: { type: string; value: string }): boolean {
        return !isLiteralToken(token.type) && /^\p{L}/u.test(token.value);
    }
}
