import { AccessNodeByIndex, ASTNode, BaseNode, Location, TokenType } from "../model/types";
import { DataType } from "../model/DataType";
import { isIdentificatorNode } from "../ast.guards";
import { CompilationContext } from "../model/CompilationContext";
import { walkAST } from "../walkAST";
import { BDOValidator } from "./utils/BDOValidator";
import { DisChordError } from "../../errors/DisChordError";
import { ErrorLevel } from "../../errors/types";
import { TypeInferrer } from "./inferrers/TypeInferrer";

/**
 * Base class for a single semantic analysis rule.
 *
 * Mirrors `SubParser`/`SubGenerator`: each rule is one focused, independently testable check
 * against a file's complete AST. An `Analyzer` subclass (chord's own, or a dialect's) just lists
 * which rules apply — it doesn't write validation logic inline itself. This is the tool chord's
 * engine provides; dialects extend `AnalysisRule` to add their own checks instead of building
 * their own ad-hoc traversal/validation code.
 * @template {string} T - Extensible token type string vector.
 * @template {BaseNode<T>} N - Extensible abstract syntax tree node layout.
 */
export abstract class AnalysisRule<T extends string, N extends BaseNode<T>> {
    /**
     * @param context - The active compilation context (symbol table, project paths, etc.).
     */
    constructor (protected context: CompilationContext<T>) {}

    /**
     * Infers the `DataType` of an expression — see `TypeInferrer`. The one of the context,
     * shared by all the rules of the compilation.
     * @returns {TypeInferrer<T, N>}
     * @protected
     */
    protected get inferrer (): TypeInferrer<T, N> {
        return this.context.inferrer;
    }

    /**
     * Runs this rule against a file's complete top-level AST. May mutate `nodes` directly (e.g.
     * inserting a synthetic import) — that's a normal compiler "lowering" step, not a side effect
     * to avoid, since `nodes` is what `Generator` renders next. If the rule determines the file
     * now needs an extra file written (a shared runtime module, ...), it registers it via
     * `this.context.extraFiles.set(absolutePath, content)` — see `CompilationContext.extraFiles`.
     * @param {ASTNode<T, N>[]} nodes - The parsed top-level AST nodes for one file.
     * @returns {void}
     * @throws {ChordError} For any violation this rule finds.
     */
    abstract check (nodes: ASTNode<T, N>[]): void;

    /**
     * Reports a violation of this rule: an analysis error at a place in the source.
     * @param {string} message - What is wrong, in the language of the user.
     * @param {Location | { location: Location }} at - Where in the source: a location, or the node the violation is about.
     * @throws {DisChordError} Always.
     * @protected
     */
    protected fail (message: string, at: Location | { location: Location }): never {
        throw new DisChordError({
            phase: ErrorLevel.Analysis,
            message,
            location: 'location' in at ? at.location : at
        });
    }

    /**
     * A validator of BDOs that reports its violations through {@link fail} and knows the types of the
     * values through {@link inferrer}: the rule has to walk with the scopes entered ({@link walkScoped})
     * for a name to be the one visible where the block is.
     * @returns {BDOValidator<T, N>}
     * @protected
     */
    protected createBDOValidator (): BDOValidator<T, N> {
        return new BDOValidator<T, N>((message, location) => this.fail(message, location), node => this.inferrer.infer(node));
    }

    /**
     * Whether `target` is a variable or parameter declared with a type, or an element of one
     * (`matriz[0]`). Only those are held to their element types: one whose type was inferred stays
     * free to change. Needs the scope of `target` entered.
     * @protected
     */
    protected isHeldByAnnotated (target: ASTNode<T, N>): boolean {
        let root = target;
        while (root.type === TokenType.ACCESO_POR_INDICE) root = (root as AccessNodeByIndex<T, N>).object;

        const symbol = isIdentificatorNode(root) ? this.context.symbolTable.lookup(root.value) : undefined;
        return symbol?.metadata.annotated === true;
    }

    /**
     * Checks the argument a call passes to a parameter. An argument of unknown type is not rejected.
     * @param {ASTNode<T, N>} argument - The argument.
     * @param {number} index - Its position in the call, from 0.
     * @param {string} name - What is called, as the message names it.
     * @param {DataType} [expected] - The type of the parameter; `undefined` leaves the argument unchecked.
     * @throws {DisChordError} If the argument does not fit.
     * @protected
     */
    protected checkArgument (argument: ASTNode<T, N>, index: number, name: string, expected: DataType | undefined): void {
        const type = this.inferrer.infer(argument);

        if (expected && type && !expected.isAssignableFrom(type)) {
            this.fail(`El argumento ${index + 1} de '${name}' es de tipo '${type.format()}', se esperaba '${expected.format()}'`, argument);
        }
    }

    /**
     * Walks `nodes` like `walkAST`, without entering any scope (see {@link walkScoped} for that), with
     * the types of the rule inferred.
     * @param {ASTNode<T, N>[]} nodes - The top-level AST nodes to walk.
     * @param {(node: ASTNode<T, N>) => void} visit - Called for each node, pre-order.
     * @param {(node: ASTNode<T, N>) => void} [exit] - Called for each node, post-order.
     * @protected
     */
    protected walk (nodes: ASTNode<T, N>[], visit: (node: ASTNode<T, N>) => void, exit?: (node: ASTNode<T, N>) => void): void {
        nodes.forEach(node => walkAST<T, N>(node, visit, exit));
    }

    /**
     * Whether any node of `nodes`, at any depth, satisfies `matches`. No scope is entered (see {@link walk}).
     * @param {ASTNode<T, N>[]} nodes - The AST nodes to look in.
     * @param {(node: ASTNode<T, N>) => boolean} matches - What is looked for; not called again once a node satisfies it.
     * @returns {boolean}
     * @protected
     */
    protected some (nodes: ASTNode<T, N>[], matches: (node: ASTNode<T, N>) => boolean): boolean {
        let found = false;

        this.walk(nodes, node => {
            found = found || matches(node);
        });

        return found;
    }

    /**
     * Walks `nodes` like `walkAST`, keeping the `SymbolTable` scope of every node that owns one
     * (see `SymbolTable.ownsScope`) entered while its subtree is visited: the scope is entered
     * before `visit` and exited after `exit`, which still sees it open. If a hook throws, the
     * scopes opened so far are exited before the error propagates, so the stack stays balanced.
     * @param {ASTNode<T, N>[]} nodes - The top-level AST nodes to walk.
     * @param {(node: ASTNode<T, N>) => void} visit - Called for each node, pre-order.
     * @param {(node: ASTNode<T, N>) => void} [exit] - Called for each node, post-order.
     * @protected
     */
    protected walkScoped (nodes: ASTNode<T, N>[], visit: (node: ASTNode<T, N>) => void, exit?: (node: ASTNode<T, N>) => void): void {
        const symbolTable = this.context.symbolTable;
        let opened = 0;

        try {
            nodes.forEach(node => walkAST<T, N>(node, current => {
                if (symbolTable.ownsScope(current)) {
                    symbolTable.enterScope(current);
                    opened++;
                }

                visit(current);
            }, current => {
                exit?.(current);

                if (symbolTable.ownsScope(current)) {
                    symbolTable.exitScope();
                    opened--;
                }
            }));
        } finally {
            while (opened-- > 0) symbolTable.exitScope();
        }
    }
}

/**
 * Static blueprint for `AnalysisRule` implementations — mirrors `SubParserClass`/`SubGeneratorClass`
 * so `Analyzer`'s static rule registry can be declared the same declarative way as `Parser.SubParsers`
 * / `Generator.SubGenerators`, instead of each rule being constructed imperatively.
 * @template {string} T - Extensible token type string vector.
 * @template {BaseNode<T>} N - Extensible abstract syntax tree node layout.
 */
export interface AnalysisRuleClass<T extends string, N extends BaseNode<T>> {
    new (context: CompilationContext<T>): AnalysisRule<T, N>;
}
