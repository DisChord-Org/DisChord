import { AnalysisRule } from "../AnalysisRule";
import { ASTNode, AssignmentNode, BaseNode, CatchNode, ListNode, LoopNode, Symbol, TokenType, VariableNode } from "../../model/types";
import { isIdentificatorNode } from "../../ast.guards";
import { AnyDataType, DataType, TupleDataType, VoidDataType } from "../../model/DataType";
import { ReturnTypeInference } from "../inferrers/ReturnTypeInference";
import { ClassesEnum } from "../../corelib/corelib.data";

/**
 * Pass 3 of the Analyzer's binding model ("Tipos"): resolves and validates each variable's
 * `dataType` now that every declaration from Pass 2 ({@link BindDeclarationsRule}) is already
 * registered in the `SymbolTable`. Runs as its own pass, after binding, rather than being folded
 * into Pass 2 itself, so that a future type check needing to see *other* variables' types (not
 * just the one currently being declared) always finds a fully populated table — the same reason
 * `BindDeclarationsRule` itself is a separate pass from reference validation.
 *
 * A variable's `dataType` is either
 *  - inferred from its initializer (delegated to {@link TypeInferrer} — literals, identifiers
 *    referencing an already-resolved variable, arithmetic/comparison/logical binary expressions,
 *    list literals (recursively combining element types into a union when they differ), and
 *    calls/reads of a core library member, typed by its `returns`),
 *  - validated against an explicit `tipo` annotation, when both are present: the inferred type
 *    must be assignable to the declared one (`tipo (texto|numero)` accepts a `numero`-only value
 *    fine — the annotation only needs to cover what's actually possible), or
 *  - left as-is (the explicit annotation, or `undefined`) when the initializer isn't inferrable at
 *    all — a call to a user function whose return type is neither declared nor inferable, an index
 *    access of unknown receiver, or a component declaration (embed, comando, ...).
 *
 * A variable declared without an annotation keeps its inferred type only while every reassignment
 * has an inferrable type assignable to it; if one is of another type, or can't be inferred, the
 * variable becomes `cualquiera` everywhere (`var a es 5` then `a es "cinco"`; `var x` then
 * `x es 5`, since its implicit value is `indefinido`). That can change what is derived from the
 * variable, so the types are resolved again until no variable is degraded anymore. An annotated
 * variable never changes: its reassignments are checked by `ValidateAssignmentTypesRule`.
 *
 * Mirrors `BindDeclarationsRule`'s own traversal: classes and functions get their own lexical
 * scope for their body, kept entered by `walkScoped` while it is visited, so a variable's resolved type
 * lands on the same `SymbolTable` scope entry `BindDeclarationsRule` created for it.
 */
export class ResolveVariableTypesRule<T extends string, N extends BaseNode<T>> extends AnalysisRule<T, N> {
    /**
     * How many times the walk is repeated because the inferred return type of a function changed; beyond
     * that the functions that still change (mutually dependent ones) keep an unknown return type.
     */
    private static readonly maxReturnPasses = 6;

    /**
     * Infers the return type of the functions that declare none, while the walk goes through them.
     * @private
     * @readonly
     */
    private readonly returns: ReturnTypeInference<T, N> = new ReturnTypeInference(this.context, this.inferrer);

    /**
     * The variables declared without an annotation, and those among them that a reassignment
     * made `cualquiera`. Symbols are compared by identity, so a variable that shadows another one
     * is its own.
     * @private
     */
    private readonly unannotated: Set<Symbol> = new Set();
    private readonly degraded: Set<Symbol> = new Set();

    /**
     * @override
     */
    check (nodes: ASTNode<T, N>[]): void {
        let changed: boolean;
        let returnPasses = 0;

        do {
            this.returns.beginPass();
            this.walkScoped(nodes, current => {
                this.declare(current);
                this.returns.enter(current);
            }, current => this.returns.exit(current));

            changed = false;
            this.walkScoped(nodes, current => {
                if (this.degradeIfReassignedToOtherType(current)) changed = true;
            });
        } while (changed || (this.returns.changed && ++returnPasses < ResolveVariableTypesRule.maxReturnPasses));

        this.walkScoped(nodes, current => this.enter(current));
    }

    /**
     * Gives each variable its type without validating anything: an annotated one its annotation,
     * the others what their initializer infers, or `cualquiera` if already degraded.
     * @private
     */
    private declare (node: ASTNode<T, N>): void {
        if (node.type === TokenType.BUCLE) {
            this.declareLoopVariable(node as LoopNode<T, N>);
            return;
        }

        if (node.type === TokenType.CAPTURA) {
            this.declareCaughtError(node as CatchNode<T, N>);
            return;
        }

        if (node.type !== TokenType.VARIABLE) return;

        const variableNode = node as VariableNode<T, N>;
        const symbolTable = this.context.symbolTable;

        if (variableNode.dataType) {
            symbolTable.setDataType(variableNode.id, variableNode.dataType);
            return;
        }

        this.declareUnannotated(variableNode.id, () => this.inferrer.infer(variableNode.value));
    }

    /**
     * Gives a name without annotation the type `infer` returns, or `cualquiera` if the name was already degraded.
     */
    private declareUnannotated (name: string, infer: () => DataType | undefined): void {
        const symbolTable = this.context.symbolTable;
        const symbol = symbolTable.lookup(name);
        if (!symbol) return;

        this.unannotated.add(symbol);
        symbolTable.setDataType(name, this.degraded.has(symbol) ? AnyDataType.Any : infer());
    }

    /**
     * Types the variable of a `para` after what the loop gives it: the element of a list, a number for
     * `rango`, a character (a text) for a text, the keys (texts) of a `bdo`, any of the elements of a
     * tuple. Anything else leaves it without a type. Like any variable without an annotation, a
     * reassignment of another type degrades it to `cualquiera`.
     * @private
     */
    private declareLoopVariable (loop: LoopNode<T, N>): void {
        this.declareUnannotated(loop.var, () => this.inferrer.inferLoopVariable(loop));
    }

    /**
     * Types the name of the error of a `capturar` as the `Error` of the core library, even though JavaScript
     * can throw any value (see `errorClass`). Like any variable without an annotation, a reassignment of
     * another type degrades it to `cualquiera`.
     * @private
     */
    private declareCaughtError (handler: CatchNode<T, N>): void {
        if (handler.param !== undefined) this.declareUnannotated(handler.param, () => this.context.coreLib.resolveClassType(ClassesEnum.Error));
    }

    /**
     * Degrades the target of a reassignment to `cualquiera` when it is a variable declared without
     * an annotation, has a type, and the assigned value has none that can be inferred or one the
     * type doesn't accept.
     * @returns {boolean} Whether a variable was degraded now.
     * @private
     */
    private degradeIfReassignedToOtherType (node: ASTNode<T, N>): boolean {
        if (node.type !== TokenType.ASIGNACION) return false;

        const target = (node as AssignmentNode<T, N>).left;
        if (!isIdentificatorNode(target)) return false;

        const symbol = this.context.symbolTable.lookup(target.value);
        if (!symbol || !this.unannotated.has(symbol) || this.degraded.has(symbol) || !symbol.dataType) return false;

        const assignedType = this.inferrer.infer((node as AssignmentNode<T, N>).assignment);
        if (assignedType && symbol.dataType.isAssignableFrom(assignedType)) return false;

        this.degraded.add(symbol);
        return true;
    }

    /**
     * For a `VariableNode`, resolves and stores its `dataType` via {@link resolveDataType}.
     * @private
     */
    private enter (node: ASTNode<T, N>): void {
        if (node.type !== TokenType.VARIABLE) return;

        const variableNode = node as VariableNode<T, N>;
        this.context.symbolTable.setDataType(variableNode.id, this.resolveDataType(variableNode));
    }

    /**
     * Resolves a variable's `dataType`. When the annotation is a tuple and the initializer is a
     * list literal, validates it contextually, position by position (see
     * {@link validateTupleLiteral}) — a tuple can never be reached through `TypeInferrer.infer`
     * (only an explicit `tipo [...]` produces one), so the general "infer, then check
     * assignability" path below could never validate one correctly: inferring `[1, "a"]` on its
     * own always yields a flat union array (`numero|texto[]`), not a tuple, and a tuple is never
     * assignable from an array regardless of elements. Otherwise, infers the type from the
     * initializer and, if an explicit `tipo` annotation is also present, checks the inferred type
     * is assignable to it.
     * @param {VariableNode<T, N>} variableNode - The variable declaration to resolve.
     * @returns {DataType | undefined} The resolved type, or `undefined` if neither an annotation
     * nor an inferrable initializer is present. `cualquiera` for a variable without an annotation
     * that a reassignment degraded.
     * @throws {DisChordError} If the explicit `tipo` annotation isn't assignable from the inferred
     * type (or, for a tuple, if the list literal's shape doesn't match it).
     * @private
     */
    private resolveDataType (variableNode: VariableNode<T, N>): DataType | undefined {
        if (variableNode.dataType instanceof TupleDataType && variableNode.value.type === TokenType.LISTA) {
            this.validateTupleLiteral(variableNode.id, variableNode.dataType, variableNode.value as ListNode<T, N>);
            return variableNode.dataType;
        }

        const inferredType = this.inferrer.infer(variableNode.value);

        if (inferredType instanceof VoidDataType) this.fail(`La variable '${variableNode.id}' se inicializó con una llamada que no devuelve ningún valor`, variableNode);

        if (variableNode.dataType && inferredType && !variableNode.dataType.isAssignableFrom(inferredType)) this.fail(`La variable '${variableNode.id}' se declaró con tipo '${variableNode.dataType.format()}' pero se le asignó un valor de tipo '${inferredType.format()}'`, variableNode);

        if (variableNode.dataType) return variableNode.dataType;

        const symbol = this.context.symbolTable.lookup(variableNode.id);
        return symbol && this.degraded.has(symbol) ? AnyDataType.Any : inferredType;
    }

    /**
     * Validates a list literal against a declared tuple type, position by position: the list must
     * have exactly as many elements as the tuple, and each element's inferred type must be
     * assignable to that position's declared type. Unlike `TypeInferrer.infer` on a list (which
     * infers a single flat union for the whole list), this is *contextual*: it only runs when a
     * `tipo [...]` annotation is already known, the same way TypeScript's checker only checks an
     * array literal against a tuple shape when one is already expected from context, rather than
     * ever inferring a tuple type from the literal on its own.
     * @param {string} id - The variable's name, for the error message.
     * @param {TupleDataType} tupleType - The declared tuple type.
     * @param {ListNode<T, N>} listNode - The list literal assigned to the variable.
     * @throws {DisChordError} If the list's length doesn't match the tuple's, or an element's
     * inferred type isn't assignable to its declared position.
     * @private
     */
    private validateTupleLiteral (id: string, tupleType: TupleDataType, listNode: ListNode<T, N>): void {
        if (listNode.body.length !== tupleType.elements.length) this.fail(`La variable '${id}' se declaró como tupla de ${tupleType.elements.length} elemento(s) pero se le asignó una lista de ${listNode.body.length}`, listNode);

        listNode.body.forEach((element, index) => {
            const elementType = this.inferrer.infer(element);
            const expectedType = tupleType.elements[index];

            if (elementType && !expectedType.isAssignableFrom(elementType)) this.fail(`La variable '${id}' se declaró con tipo '${tupleType.format()}', pero el elemento ${index} es de tipo '${elementType.format()}', se esperaba '${expectedType.format()}'`, element);
        });
    }
}
