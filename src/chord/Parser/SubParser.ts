import { ASTNode, BaseNode, LiteralNode, Location, ODBMode, ODBNode, PeekType, Token, TokenType, TokenTypeUnion } from "../model/types";
import { Parser } from "./Parser";
import { TokenStream } from "./utils/TokenStream";

/**
 * Abstract base for the Delegation Pattern in the DisChord/Chord Parser.
 * 
 * Instead of bloating the main Parser class, specific grammar rules (Statements, 
 * Expressions, Discord-specific structures) are delegated to subclasses of SubParser.
 * It provides a proxy interface to the parent Parser's state and utility methods.
 */
export abstract class SubParser<T extends string, N extends BaseNode<T>> {
    /**
     * @param parent - Reference to the orchestrator Parser instance (Chord or DisChord).
     */
    constructor(protected parent: Parser<T, N>) {}

    /**
     * Executes the specific parsing logic for this grammar unit.
     * @returns A specialized ASTNode or a generic ASTNode branch.
     */
    abstract parse(): ASTNode<T, N>;
    
    /**
     * Proxies the consumption of tokens to the parent parser.
     * Advances the token pointer if the type matches.
     */
    protected consume(expectedTypes: string | string[], message?: string) {
        return this.parent.stream.consume(expectedTypes, message);
    }

    /**
     * Records the identifier token that names something the source declares, and answers the name.
     * @param kind - What is declared (a `DeclarationKind`, or a kind of the dialect).
     * @param token - The identifier token, as consumed.
     * @returns The declared name.
     */
    protected declare(kind: string, token: Token<T>): string {
        return this.parent.declarations.record(kind, token);
    }

    /**
     * Makes the names declared while `body` parses belong to a class or function.
     * @param container - Its name.
     * @param body - What parses its body.
     * @returns What `body` answers.
     */
    protected within<R>(container: string, body: () => R): R {
        return this.parent.declarations.within(container, body);
    }

    /**
     * Looks ahead at tokens through the parent's token stream without consuming them.
     * @returns The current token without consuming it.
     */
    protected peek(type: PeekType = 'this'): Token<T> {
        return this.parent.stream.peek(type);
    }

    /**
     * The token the construct about to be parsed starts with: the current one, or the `nuevo` right
     * before it when the construct is written after one (`nuevo comando`, `nuevo evento`). Called
     * before the construct consumes anything.
     * @returns The token where the construct starts.
     */
    protected constructStart(): Token<T> {
        const previous = this.peek('prev');
        return previous.type === TokenType.Nuevo ? previous : this.peek();
    }

    /**
     * Consumes the name of a function or a property. That of a class member can be a reserved word
     * (`funcion en() {}`, `prop entre`), so members can carry the names of the core library's
     * (`Lista.en`); a free one, like variables, parameters and class names, keeps rejecting them.
     * @param isMember - Whether the name is that of a class member.
     * @param message - The error if there is no name.
     * @returns The token of the name.
     */
    protected consumeMemberName(isMember: boolean, message: string): Token<T> {
        const next = this.peek();

        return this.consume(isMember && TokenStream.isKeywordWord(next) ? next.type : TokenType.IDENTIFICADOR, message);
    }

    /**
     * Parses a `{ ... }` block and answers its statements.
     * @returns The statements of the block.
     */
    protected parseBlockBody(): ASTNode<T, N>[] {
        return this.parent.parseBlockBody();
    }

    /** See `Parser.parseBDO`. */
    protected parseBDO(mode?: ODBMode): ODBNode<T, N> {
        return this.parent.parseBDO(mode);
    }

    /** See `Parser.fail`. */
    protected fail(message: string, at: Location | { location: Location }): never {
        return this.parent.fail(message, at);
    }

    /**
     * Parses `item` until `closer` is next, skipping the optional commas between items. The closer
     * is not consumed.
     * @param closer - The token type that ends the list.
     * @param item - Parses one item; it has to consume at least a token.
     * @param stopAtEnd - Whether the end of the file also ends the list (the closer is then missing).
     */
    protected parseDelimited(closer: string, item: () => void, stopAtEnd: boolean = false): void {
        while (this.peek().type !== closer && !(stopAtEnd && this.isAtEnd())) {
            item();
            this.match(TokenType.COMA);
        }
    }

    /**
     * The `indefinido` literal a declaration holds when it is not given a value (`var x`, `prop x`).
     * @param start - Where the declaration starts: the literal is not written, so it is located there.
     */
    protected createUndefinedLiteral(start: { location: Location }): LiteralNode<T> {
        return this.createNode<LiteralNode<T>>({
            type: TokenType.LITERAL,
            value: undefined,
            raw: TokenType.Indefinido
        }, start);
    }

    /**
     * Generates an ASTNode using the parent's factory method, located where the construct starts.
     * @param node Omitted Node
     * @param start - What the construct starts with: its first token, or the node of its left operand.
     * @returns The generated ASTNode
     */
    protected createNode<NodeType extends ASTNode<T, N>> (node: Omit<NodeType, 'location'>, start: { location: Location }): NodeType {
        return this.parent.createNode(node, start);
    }

    public get cursor (): number {
        return this.parent.stream.cursor;
    }

    public isAtEnd (): boolean {
        return this.parent.stream.isAtEnd();
    }

    public match(types: string | string[]): boolean {
        return this.parent.stream.match(types);
    }
}

/**
 * Static blueprint for SubParser implementations.
 * Defines the contract for registration and identification of grammar specialists.
 * @template T - Extensible custom token types vector.
 * @template N - Extensible custom AST node structures vector.
 */
export interface SubParserClass<T extends string, N extends BaseNode<T>> {
    /** 
     * Constructor signature: accepts any instance that extends the base Parser.
     */
    new (parent: Parser<T, N>): SubParser<T, N>;
    
    /** 
     * The token type string that triggers the activation of this specific sub-parser.
     */
    triggerToken: TokenTypeUnion<T> | undefined;

    /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    keywords: TokenTypeUnion<T | string>[];

    /**
     * Whether the syntax of the statement its trigger starts goes on with a block (`intentar { ... }`), so a
     * `{` after the trigger is not the value of a property of a block (see `BDOParser`). Omitted means `false`.
     */
    opensBlock?: boolean;

    /**
     * Whether the statement its trigger starts is code in a block that runs it even with a plain value behind
     * (`lanzar 404`), and not a property. Omitted means `false`.
     */
    isCodeWithValue?: boolean;
}