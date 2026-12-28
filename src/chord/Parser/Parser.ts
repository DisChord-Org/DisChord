import { TokenStream } from "./utils/TokenStream";
import { ChordError } from "../../errors/ChordError";
import { ErrorLevel } from "../../errors/types";
import { ASTNode, Token, TokenType, BaseNode, Location, ODBMode, ODBNode, TokenTypeUnion } from "../model/types";

import { CompilationContext } from "../model/CompilationContext";
import { DeclarationLog } from "../model/DeclarationLog";
import { DecoratorProcessor } from "./utils/DecoratorProcessor";
import { ParserContext } from "./ParserContext";
import { SubParser, SubParserClass } from "./SubParser";
import { byTriggerToken } from "../DelegateRegistry";
import { SymbolTable } from "../model/SymbolsTable";
import { KeyWords } from "../KeywordsManager";
import { CoreLibUtils } from "../corelib/CoreLibUtils";

import { BDOParser } from "./Grammar/BDOParser";
import { AccessParser } from "./Grammar/Expressions/AccessParser";
import { AditiveParser } from "./Grammar/Expressions/AditiveParser";
import { ArithmeticParser } from "./Grammar/Expressions/ArithmeticParser";
import { AssignmentParser } from "./Grammar/Expressions/AssignmentParser";
import { ComparisionParser } from "./Grammar/Expressions/ComparisionParser";
import { ExpressionParser } from "./Grammar/Expressions/ExpressionParser";
import { LiteralParser } from "./Grammar/Expressions/LiteralParser";
import { LogicalParser } from "./Grammar/Expressions/LogicalParser";
import { NotParser } from "./Grammar/Expressions/NotParser";
import { UnaryParser } from "./Grammar/Expressions/UnaryParser";
import { PrimaryParser } from "./Grammar/PrimaryParser/PrimaryParser";
import { StatementParser } from "./Grammar/StatementParser/StatementParser";
import { VariableParser } from "./Grammar/StatementParser/VariableParser";
import { ConditionParser } from "./Grammar/StatementParser/ConditionParser";
import { BlockParser } from "./Grammar/BlockParser";
import { LoopParser } from "./Grammar/StatementParser/LoopParser";
import { TryParser } from "./Grammar/StatementParser/TryParser";
import { ThrowParser } from "./Grammar/StatementParser/ThrowParser";
import { CatchParser } from "./Grammar/StatementParser/CatchParser";
import { ReturnParser } from "./Grammar/StatementParser/ReturnParser";
import { PropertyParser } from "./Grammar/StatementParser/PropertyParser";
import { ImportParser } from "./Grammar/StatementParser/ModuleParser/ImportParser";
import { ExportParser } from "./Grammar/StatementParser/ModuleParser/ExportParser";
import { ClassParser } from "./Grammar/StatementParser/ClassParser";
import { ExitParser } from "./Grammar/StatementParser/FlowParser/ExitParser";
import { PassParser } from "./Grammar/StatementParser/FlowParser/PassParser";
import { FunctionParser } from "./Grammar/StatementParser/FunctionParser";

/**
 * Core parsing orchestrator for the DisChord transpile engine.
 * Responsabilities include owning the token stream, registry and routing of granular grammatical sub-parsers,
 * error boundary management with user-friendly diagnostics, and AST generation.
 *
 * @class Parser
 * @extends {ParserContext<T, N>}
 * @template T - The token type union constraint, extending string.
 * @template N - The base AST node model interface constraint.
 */
export class Parser<T extends string, N extends BaseNode<T>> extends ParserContext<T, N> {
    /**
     * Accumulated abstract syntax tree root-level nodes.
     * @public
     * @type {ASTNode<T, N>[]}
     */
    public nodes: ASTNode<T, N>[] = [];

    /** Where the token stream was when the statement of the top level being parsed began. */
    private topLevelStart = 0;

    /**
     * Every name the parsed source declares, with where it is written and what it belongs to.
     * @public
     * @readonly
     * @type {DeclarationLog<T>}
     */
    public readonly declarations: DeclarationLog<T> = new DeclarationLog<T>();

    /**
     * The decorators read and not yet consumed by a node. Per parser: a file is parsed with nothing left over from another.
     * @public
     */
    public readonly decorators: DecoratorProcessor = new DecoratorProcessor();
    
    /**
     * The tokens being parsed and the cursor over them. Public because the sub-parsers and the
     * type-annotation parser read and consume their tokens through it.
     * @public
     * @readonly
     */
    public readonly stream: TokenStream<T>;

    /**
     * Creates an instance of the Parser orchestrator.
     *
     * @constructor
     * @param {Token<T>[]} tokens - Array of lexed tokens to consume during parsing.
     * @param {number} [current=0] - Starting index cursor in the token stream.
     * @param {CompilationContext<T>} context - Global compilation context holding compiler utilities like Symbols Table.
     */
    constructor(
        tokens: Token<T>[],
        current: number = 0,
        private context: CompilationContext<T>
    ) {
        super();

        this.stream = new TokenStream(tokens, current);

        this.setOwner(this);
        this.registerInstances();
    }

    /**
     * Statically defined grammar sub-parsers collection mapping grammatical blocks to specialized handlers.
     * @private
     * @static
     * @type {SubParserClass<TokenType, BaseNode<TokenType>>[]}
     */
    private static SubParsers: SubParserClass<TokenType, BaseNode<TokenType>>[] = [
        AditiveParser, ArithmeticParser, AssignmentParser,
        ComparisionParser, ExpressionParser, LogicalParser, NotParser,
        UnaryParser, BDOParser, PrimaryParser, LiteralParser,
        AccessParser, StatementParser, VariableParser,
        BlockParser, ConditionParser, LoopParser, TryParser, CatchParser, ReturnParser, ThrowParser,
        PropertyParser, ImportParser, ExportParser, ClassParser, ExitParser, PassParser, FunctionParser
    ];
    /** {@link SubParsers} indexed by the token each one answers to. */
    private static readonly ParsersByToken = byTriggerToken(Parser.SubParsers);

    /**
     * Resolves and returns an instantiated SubParser capable of handling the current operational token type.
     * @param {TokenTypeUnion<TokenType>} tokenType - The current lookahead token type structure.
     * @returns {SubParser<T, N> | undefined} The resolved grammar controller executor, or undefined if unmapped.
     * @public
     */
    public getChordSubParserByToken(tokenType: TokenTypeUnion<T>): SubParser<T, N> | undefined {
        const TargetClass = Parser.ParsersByToken.get(tokenType) as SubParserClass<T, N> | undefined;
        return TargetClass ? this.get(TargetClass) : undefined;
    }

    /**
     * Registers the structural grammar components with the compilation context.
     * @protected
     * @static
     * @param {CompilationContext<TokenTypeUnion<string>>} context - The compilation context to register the grammar with.
     * @returns {void}
     */
    protected static registerGrammar (context: CompilationContext<TokenTypeUnion<string>>): void {
        Parser.registerKeywords(context.keywordsManager);
    }

    /**
     * Registers the keywords the structural grammar components bring into a keywords registry.
     * @protected
     * @static
     * @param {KeyWords<string>} keywordsManager - The registry to add the keywords to.
     * @returns {void}
     */
    protected static registerKeywords (keywordsManager: KeyWords<string>): void {
        Parser.SubParsers.forEach(instance => keywordsManager.extendWith(instance.keywords));
    }

    /**
     * Binds instance-level routing tables for the injected SubParsers into the core execution context.
     * @protected
     * @returns {void}
     */
    protected registerInstances(): void {
        Parser.SubParsers.forEach(instance => {
            this.register(instance as unknown as SubParserClass<T, N>);
        });
    }

    /**
     * Processes the token stream to construct the final array of AST nodes.
     * Consumes expressions and statements iteratively until EOF is reached.
     *
     * @public
     * @returns {ASTNode<T, N>[]} The collection of parsed Abstract Syntax Tree root nodes.
     */
    public parse(): ASTNode<T, N>[] {
        while (!this.stream.isAtEnd()) {
            this.topLevelStart = this.stream.cursor;
            const node: ASTNode<T, N> = this.parseStatement();
            if (node) this.nodes.push(node);
        }

        return this.nodes;
    }

    /**
     * Fails at the current token if a construct that is a module of its own (a command, an event)
     * is not a statement of the top level of the file. Called by its parser before it consumes
     * the keyword, or right after the `nuevo` that comes before it.
     *
     * @public
     * @param {string} construct - How the message names it.
     * @throws {ChordError} If it sits inside a function, a class, a block...
     */
    public requireTopLevel (construct: string): void {
        if (this.stream.cursor - this.topLevelStart <= 1) return;

        this.fail(`'${construct}' solo puede declararse en el nivel superior del archivo, no dentro de una función, una clase u otro bloque`, this.stream.peek());
    }

    /**
     * Reports a syntax error at a place in the source: a location, or the token or node it is about.
     * @throws {ChordError} Always.
     */
    public fail (message: string, at: Location | { location: Location }): never {
        throw new ChordError({
            phase: ErrorLevel.Parser,
            message,
            location: 'location' in at ? at.location : at
        });
    }

    /**
     * Accessor to get the global compilation Symbols Table mapping.
     * * @public
     * @readonly
     * @type {SymbolTable}
     */
    public get SymbolTable (): SymbolTable {
        return this.context.symbolTable;
    }

    /**
     * Accessor to retrieve the core library lookups of the dialect being compiled.
     * @public
     * @readonly
     * @type {CoreLibUtils}
     */
    public get CoreLib (): CoreLibUtils {
        return this.context.coreLib;
    }

    /**
     * Factory utility to instantiate AST nodes, located where the construct starts.
     *
     * @public
     * @template NodeType - The structural node target type extending ASTNode.
     * @param {Omit<NodeType, 'location'>} node - The node structure payload.
     * @param {{ location: Location }} start - What the construct starts with: its first token (a keyword, a bracket, a name), or the node of its left operand.
     * @returns {NodeType} The fully built AST node structure, located at its start.
     */
    public createNode<NodeType extends ASTNode<T, N>> (node: Omit<NodeType, 'location'>, start: { location: Location }): NodeType {
        return {
            ...node,
            location: start.location
        } as NodeType;
    }

    /**
     * Detects and parses the beginner-friendly class declaration shorthand, expected to be
     * called right after an already-consumed `nuevo` token: `nuevo <ClaseBase> <Nombre> { ... }`.
     * The grammar lives in {@link ClassParser.tryParseShorthand}; the dialects call it from here.
     *
     * @public
     * @returns {ASTNode<T, N> | null} The parsed class declaration, or null if the upcoming tokens
     * don't match the shorthand shape (in which case nothing is consumed).
     */
    public tryParseClassShorthand (): ASTNode<T, N> | null {
        return this.get(ClassParser).tryParseShorthand();
    }

    /**
     * Extensibility hook intended for parsing custom dialect elements or macro statements.
     *
     * @public
     * @returns {ASTNode<T, N> | null} Parsed customized ASTNode or null if not applicable.
     */
    public parseCustomStatement (): ASTNode<T, N> | null {
        return null;
    }

    /** Whether a statement of the dialect that does not end in a block is next, so `BDOParser` does not read it as a property. */
    public isCustomStatementAhead (): boolean {
        return false;
    }

    /**
     * Parses a single statement, polymorphic over dialect overrides (e.g. `DisChordParser`
     * routes this through `DisChordStatementParser` to apply its own statement-level handling —
     * notably, binding a reusable name to a `nuevo embed`/`nuevo boton` declaration). Any
     * SubParser that needs "parse whatever comes next as a statement" (a block body, a BDO's
     * executable statements, an exported declaration, ...) should call this — not
     * `this.parent.get(StatementParser).parse()` directly, which always resolves to the native
     * Chord StatementParser and silently skips dialect-level statement handling.
     *
     * @public
     */
    public parseStatement (): ASTNode<T, N> {
        return this.get(StatementParser).parse();
    }

    /**
     * Parses a `{ ... }` block and answers its statements.
     *
     * @public
     */
    public parseBlockBody (): ASTNode<T, N>[] {
        return this.get(BlockParser).parse().body;
    }

    /** Parses a `{ ... }` block of properties (a BDO) in the mode requested; a block with code is intelligent whatever it is. */
    public parseBDO (mode: ODBMode = ODBMode.Simple): ODBNode<T, N> {
        return this.get(BDOParser).parse(mode);
    }
}