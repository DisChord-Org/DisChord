import { ChordError } from "../../errors/ChordError";
import { ErrorLevel } from "../../errors/types";
import { CompilationContext } from "../model/CompilationContext";
import { ASTNode, BaseNode, TokenType } from "../model/types";
import { byTriggerToken } from "../DelegateRegistry";
import { GeneratorContext } from "./GeneratorContext";
import { SubGenerator, SubGeneratorClass } from "./SubGenerator";

import { ConditionVisitor } from "./visitors/control/ConditionVisitor";
import { ExitVisitor } from "./visitors/control/ExitVisitor";
import { LoopVisitor } from "./visitors/control/LoopVisitor";
import { TryVisitor } from "./visitors/control/TryVisitor";
import { ThrowVisitor } from "./visitors/control/ThrowVisitor";
import { PassVisitor } from "./visitors/control/PassVisitor";
import { ReturnVisitor } from "./visitors/control/ReturnVisitor";

import { JSVisitor } from "./visitors/core/JSVisitor";
import { NewVisitor } from "./visitors/core/NewVisitor";

import { BDOVisitor } from "./visitors/expressions/BDOVisitor";
import { BinaryExpressionVisitor } from "./visitors/expressions/BinaryExpressionVisitor";
import { ExpressionVisitor } from "./visitors/expressions/ExpressionVisitor";
import { ListVisitor } from "./visitors/expressions/ListVisitor";
import { LiteralVisitor } from "./visitors/expressions/LiteralVisitor";
import { NoUnaryVisitor } from "./visitors/expressions/NoUnary";
import { UnaryVisitor } from "./visitors/expressions/UnaryVisitor";

import { ExportVisitor } from "./visitors/modularity/ExportVisitor";
import { FunctionVisitor } from "./visitors/modularity/FunctionVisitor";
import { ImportVisitor } from "./visitors/modularity/ImportVisitor";

import { ClassVisitor } from "./visitors/oop/ClassVisitor";
import { PropertyVisitor } from "./visitors/oop/PropertyVisitor";
import { SuperVisitor } from "./visitors/oop/SuperVisitor";
import { ThisVisitor } from "./visitors/oop/ThisVisitor";

import { AccessVisitor } from "./visitors/variables/AccessVisitor";
import { CallVisitor } from "./visitors/variables/CallVisitor";
import { IdentificatorVisitor } from "./visitors/variables/IdentificatorVisitor";
import { IndexAccessVisitor } from "./visitors/variables/IndexAccessVisitor";
import { VariableVisitor } from "./visitors/variables/VariableVisitor";
import { AssignmentVisitor } from "./visitors/variables/AssignmentVisitor";

/**
 * Main Orchestrator for the Code Generation phase in Chord.
 * Traverses the AST and delegates the translation of individual nodes 
 * to registered SubGenerators.
 */
export class Generator<T extends string, N extends BaseNode<T>> extends GeneratorContext<T, N> {
    /**
     * @param context - The active compilation context (symbol table, project paths, etc.).
     * @param nodes - The current file's complete top-level AST, captured once here (mirroring how
     * a TS `TransformationContext` closes over its `SourceFile` at transform setup) instead of
     * being set later as a side effect of calling `generate()`. Exposed as `this.nodes` so a
     * visitor that needs to look at its *siblings* — not just its own node — can do so (e.g.
     * `ClientInitVisitor`, writing its own separate output file, which still needs to know what
     * the file imports).
     */
    constructor(
        public readonly context: CompilationContext<T>,
        public readonly nodes: ASTNode<T, N>[]
    ) {
        super();

        this.setOwner(this);
        this.registerVisitors();
    }

    /**
     * Registry of all native Chord sub-generators.
     * Maps the AST node type string to its corresponding class constructor.
     */
    private static readonly SubGenerators: SubGeneratorClass<TokenType, BaseNode<TokenType>>[] = [
        ConditionVisitor, ExitVisitor, LoopVisitor, TryVisitor, ThrowVisitor, PassVisitor, ReturnVisitor,
        JSVisitor, NewVisitor, BDOVisitor, BinaryExpressionVisitor, ExpressionVisitor,
        ListVisitor, LiteralVisitor, NoUnaryVisitor, UnaryVisitor,
        ExportVisitor, FunctionVisitor, ImportVisitor, ClassVisitor, PropertyVisitor,
        SuperVisitor, ThisVisitor, AccessVisitor, AssignmentVisitor, CallVisitor,
        IdentificatorVisitor, IndexAccessVisitor, VariableVisitor
    ];

    /**
     * {@link SubGenerators} indexed by the node type each one answers to: a visit is a lookup, not
     * a scan of the list.
     * @private
     * @static
     */
    private static readonly VisitorsByType = byTriggerToken(Generator.SubGenerators);

    /**
     * Populates the local IoC context with the native sub-generators mapping.
     * @protected
     */
    protected registerVisitors (): void {
        this.nativeVisitors.forEach(instance => this.register(instance));
    }

    /**
     * The native sub-generators as this generator's own types — the one cast of the registry, which is
     * declared over chord's token types.
     * @private
     */
    private get nativeVisitors (): SubGeneratorClass<T, N>[] {
        return Generator.SubGenerators as unknown as SubGeneratorClass<T, N>[];
    }

    /**
     * The sub-generator in charge of a node, if there is one — this generator's own registry, so a
     * subclass extends it by answering its dialect's node types before delegating here.
     * @param node - The node about to be generated.
     * @protected
     */
    protected visitorFor(node: ASTNode<T, N>): SubGenerator<T, N> | undefined {
        const VisitorClass = Generator.VisitorsByType.get(node.type) as SubGeneratorClass<T, N> | undefined;

        return VisitorClass && this.get(VisitorClass);
    }

    /**
     * Compiles `this.nodes` — the full top-level AST passed in at construction — into a runnable
     * JavaScript string.
     */
    public generate(): string {
        const body = this.nodes.map(node => this.visitStatement(node) + ';').join('\n');

        return `\n${body}\n`;
    }

    /**
     * Processes an individual AST Node by routing it to its matching SubGenerator.
     * Which SubGenerator that is comes from {@link visitorFor}: it is what a dialect (e.g.
     * `DisChordGenerator`) overrides to add its own node types, not this method.
     * @param node - The target node to be generated.
     */
    public visit(node: ASTNode<T, N>): string {
        const visitor = this.visitorFor(node);

        if (!visitor) throw new ChordError({
            phase: ErrorLevel.Compiler,
            message: `Generador: Error al procesar el tipo de nodo '${node.type}'. Asegúrate de que su visitor esté correctamente registrado.`,
            location: node.location
        });

        return visitor.visit(node);
    }

    /**
     * Visits a node known to sit in *statement* position (a top-level program node, or an entry
     * in a block/loop/condition/function body) rather than expression position — deferring to the
     * responsible SubGenerator's `needsStatementParens` to decide whether its output needs
     * wrapping there (see `SubGenerator.needsStatementParens` / `BDOVisitor.needsStatementParens`).
     *
     * Both the code and the `needsStatementParens` decision come from the same polymorphic
     * {@link visitorFor}, so a dialect-registered node is asked for parens exactly like a native
     * one (today only BDO answers `true`). A node no sub-generator claims gets no wrapping, and the
     * `visit` that runs first is what reports it.
     * @param node - The target statement-position node to be generated.
     */
    public visitStatement(node: ASTNode<T, N>): string {
        const code = this.visit(node);

        return this.visitorFor(node)?.needsStatementParens(node) ? `(${code})` : code;
    }
}