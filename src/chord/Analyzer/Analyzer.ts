import { ASTNode, BaseNode, TokenType } from "../model/types";
import { CompilationContext } from "../model/CompilationContext";
import { AnalysisRule, AnalysisRuleClass } from "./AnalysisRule";
import { ValidateStatementPlacementRule } from "./rules/ValidateStatementPlacementRule";
import { ValidateDeclarationNamesRule } from "./rules/ValidateDeclarationNamesRule";
import { BindImportsRule } from "./rules/BindImportsRule";
import { ValidateImportTargetsRule } from "./rules/ValidateImportTargetsRule";
import { BindDeclarationsRule } from "./rules/BindDeclarationsRule";
import { ValidateKnownNamesRule } from "./rules/ValidateKnownNamesRule";
import { ValidateRangeCallsRule } from "./rules/ValidateRangeCallsRule";
import { ValidateClassHierarchyRule } from "./rules/ValidateClassHierarchyRule";
import { ValidateTypeAnnotationsRule } from "./rules/ValidateTypeAnnotationsRule";
import { ResolveVariableTypesRule } from "./rules/ResolveVariableTypesRule";
import { ValidateAssignmentTypesRule } from "./rules/ValidateAssignmentTypesRule";
import { ValidateIndexAccessRule } from "./rules/ValidateIndexAccessRule";
import { ValidateNoValueUsesRule } from "./rules/ValidateNoValueUsesRule";
import { ValidateConditionAssignmentsRule } from "./rules/ValidateConditionAssignmentsRule";
import { ValidateUselessStatementsRule } from "./rules/ValidateUselessStatementsRule";
import { ValidateCallTargetsRule } from "./rules/ValidateCallTargetsRule";
import { ValidateReturnTypesRule } from "./rules/ValidateReturnTypesRule";
import { ValidateCallArgumentsRule } from "./rules/ValidateCallArgumentsRule";
import { ResolveNamedArgumentsRule } from "./rules/ResolveNamedArgumentsRule";
import { ValidateKnownMembersRule } from "./rules/ValidateKnownMembersRule";
import { ResolveAwaitedCallsRule } from "./rules/ResolveAwaitedCallsRule";
import { ResolveDispatchedCallsRule } from "./rules/ResolveDispatchedCallsRule";
import { ResolveMemberAccessesRule } from "./rules/ResolveMemberAccessesRule";
import { MarkInterpolatedBooleansRule } from "./rules/MarkInterpolatedBooleansRule";
import { RequiresConsoleRuntimeRule } from "./rules/RequiresConsoleRuntimeRule";
import { RequiresRuntimeHelpersRule } from "./rules/RequiresRuntimeHelpersRule";

/**
 * The class of a rule, however its constructor is declared: what a rule of the list is looked up by.
 */
type RuleTarget<T extends string, N extends BaseNode<T>> = abstract new (...args: never[]) => AnalysisRule<T, N>;

/**
 * Engine for the semantic analysis phase, run once per file between parsing and generation:
 *
 *     const ast = parser.parse();
 *     new Analyzer(context).analyze(ast);          // <- this phase
 *     const output = new Generator(context, ast).generate();
 *
 * This class is the tool chord provides for the phase — a generic registry that runs whatever
 * `AnalysisRule`s are registered, in order. Chord declares its own in the static {@link Rules} list;
 * dialects (e.g. `DisChordAnalyzer`) override {@link registerRules} to push their own on top of
 * `super.registerRules()` — the same static-registry shape `Parser.SubParsers`/`Generator.SubGenerators`
 * already use, instead of writing validation logic of their own from scratch.
 * @template {string} T - Extensible token type string vector.
 * @template {BaseNode<T>} N - Extensible abstract syntax tree node layout.
 */
export class Analyzer<T extends string, N extends BaseNode<T>> {
    /**
     * Rules this analyzer runs, in order. Populated by {@link registerRules} from the static
     * {@link Rules} list.
     * @protected
     */
    protected rules: AnalysisRule<T, N>[] = [];

    /**
     * Chord's own analysis rules, in the order they must run — mirrors `Parser.SubParsers`: a
     * static, declarative list instead of imperative `this.rules.push(...)` calls in the
     * constructor.
     * @private
     * @static
     */
    private static readonly Rules: AnalysisRuleClass<TokenType, BaseNode<TokenType>>[] = [
        // A statement where the JavaScript it becomes is not valid (`salir` outside a loop...).
        ValidateStatementPlacementRule,

        // A declared name can't be one of a class of the core library. First, so this is the error
        // given instead of a duplicate declaration.
        ValidateDeclarationNamesRule,

        // Pass 1 ("Imports"): bind every imported name before anything else needs to see it.
        BindImportsRule,

        // Import targets must exist. Runs before any lowering rule inserts a synthetic import
        // (those point at generated `dist/` files with no source counterpart).
        ValidateImportTargetsRule,

        // Pass 2 ("Variables"): bind every declaration (classes, functions, variables,
        // properties) across the whole file, so forward references resolve regardless of
        // source order.
        BindDeclarationsRule,

        // The `extiende` chains between the classes of the file: no cycles, parents declared first.
        ValidateClassHierarchyRule,

        // Pass 3 ("Tipos"): reference/type validation against the now-complete symbol table. The
        // names an annotation uses are checked first, so the rest can trust them.
        ValidateTypeAnnotationsRule,

        // Every name that is used has to be declared somewhere; runs before the rules that type the names.
        ValidateKnownNamesRule,

        // `rango` only as what a `para` goes over, with one or two arguments; before anything types the call.
        ValidateRangeCallsRule,

        // `si (x es 5)` stores, it does not compare: the comparison is `igual`.
        ValidateConditionAssignmentsRule,

        // A value or an operation on its own does nothing: a missing operator, `igual` for `es`.
        ValidateUselessStatementsRule,

        ResolveVariableTypesRule,

        // A call that returns no value can only be a statement; needs the types above.
        ValidateNoValueUsesRule,
        ValidateCallTargetsRule,

        // Reassignment validation — needs every variable's dataType already resolved by Pass 3
        // above, so it runs after it rather than as part of it.
        ValidateAssignmentTypesRule,

        // A literal index past the end of a tuple; needs the same resolved types.
        ValidateIndexAccessRule,

        // Checks each `devolver` against the declared return type; needs the types resolved by Pass 3.
        ValidateReturnTypesRule,

        // Puts the arguments given by name in their position, before anything reads them by position.
        ResolveNamedArgumentsRule,

        // Checks the arguments of each call against the declared parameter types.
        ValidateCallArgumentsRule,

        // A member that a value of a closed core library class does not have; needs the same resolved types.
        ValidateKnownMembersRule,

        // Decides which calls are awaited; needs the types resolved by Pass 3.
        ResolveAwaitedCallsRule,

        // Decides how calls on a receiver of union type are emitted; needs the same resolved types.
        ResolveDispatchedCallsRule,

        // Decides the name each member access is emitted with; needs the types above.
        ResolveMemberAccessesRule,

        // Marks the booleans of interpolated texts; needs the types above.
        MarkInterpolatedBooleansRule,

        // Lowering rules — independent of the 3-pass binding model above, they don't touch
        // SymbolTable at all.
        RequiresConsoleRuntimeRule,
        RequiresRuntimeHelpersRule
    ];

    /**
     * @param context - The active compilation context (symbol table, project paths, etc.).
     */
    constructor (protected context: CompilationContext<T>) {
        this.registerRules();
    }

    /**
     * Instantiates every rule in {@link Rules} against this analyzer's context, in order. A
     * dialect subclass overrides this to call `super.registerRules()` first (so its own rules run
     * after chord's, preserving the 3-pass binding model) and then push its own rule classes.
     * @protected
     */
    protected registerRules (): void {
        Analyzer.Rules.forEach(RuleClass => {
            this.rules.push(new (RuleClass as unknown as AnalysisRuleClass<T, N>)(this.context));
        });
    }

    /**
     * Puts `rule` right before the rule that is an instance of `target`, so it runs first.
     * @param {RuleTarget<T, N>} target - The class of a rule already in the list.
     * @param {AnalysisRule<T, N>} rule - The rule to insert.
     * @throws {Error} If no rule of the list is an instance of `target`: a rule that silently ended up elsewhere would run in the wrong order.
     * @protected
     */
    protected insertRuleBefore (target: RuleTarget<T, N>, rule: AnalysisRule<T, N>): void {
        this.rules.splice(this.indexOfRule(target), 0, rule);
    }

    /**
     * Puts `rule` in the place of the rule that is an instance of `target`.
     * @param {RuleTarget<T, N>} target - The class of a rule already in the list.
     * @param {AnalysisRule<T, N>} rule - The rule that takes its place.
     * @throws {Error} If no rule of the list is an instance of `target`.
     * @protected
     */
    protected replaceRule (target: RuleTarget<T, N>, rule: AnalysisRule<T, N>): void {
        this.rules[this.indexOfRule(target)] = rule;
    }

    private indexOfRule (target: RuleTarget<T, N>): number {
        const index = this.rules.findIndex(rule => rule instanceof target);

        if (index === -1) throw new Error(`No hay ninguna regla ${target.name} entre las del analizador.`);

        return index;
    }

    /**
     * Runs every registered rule over a file's complete AST, in order. Any extra files a rule
     * determines the file now needs go straight into `context.extraFiles` (see `AnalysisRule`) —
     * there's nothing left for this method to aggregate.
     * @param {ASTNode<T, N>[]} nodes - The parsed top-level AST nodes for one file.
     * @returns {void}
     * @throws {ChordError} Whatever the first violated rule throws.
     */
    public analyze (nodes: ASTNode<T, N>[]): void {
        this.rules.forEach(rule => rule.check(nodes));
    }
}
