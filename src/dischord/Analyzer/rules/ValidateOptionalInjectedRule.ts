import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { StatementLists } from "../../../chord/Analyzer/utils/StatementLists";
import { walkAST } from "../../../chord/walkAST";
import { AccessNode, BinaryExpressionNode, ConditionNode, IdentificatorNode, TokenType, TryNode } from "../../../chord/model/types";
import { isAccessNode, isIdentificatorNode } from "../../../chord/ast.guards";
import { eventsMap } from "../../tables/mappings";
import { DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType, EventNode } from "../../types";

/**
 * Rejects reading a member of a name an event may leave `indefinido` (`mensaje` of `mensajeBorrado`,
 * which only has the ids of a message that was not cached) without having looked at it first: it
 * would compile and fail when such an event arrives.
 *
 * There is no narrowing of types, so this looks for the usual ways of guarding, and keeps quiet when
 * in doubt: inside a `si` whose condition uses the name by itself, to the right of a `y` or an `o`
 * whose left side does, after a `si` that does and ends in `devolver` or `lanzar`, and inside an `intentar`.
 */
export class ValidateOptionalInjectedRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    /** The injected name that already holds what a member of the missing object would give. */
    private static readonly Ids: Readonly<Record<string, string>> = { id: 'mensajeId', canalId: 'canalId', servidorId: 'servidorId' };

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        this.walk(nodes, current => {
            if (current.type !== DisChordTokenType.EVENTO) return;

            Object.entries(eventsMap[(current as EventNode).name]?.types ?? {}).forEach(([ name, type ]) => {
                if (typeof type === 'object' && 'optional' in type && type.optional) this.validate(current, name);
            });
        });
    }

    /**
     * @throws {DisChordError} At the first member of `name` read without a guard.
     * @private
     */
    private validate (event: DisChordASTNode, name: string): void {
        const guarded = this.guardedNodes(event, name);

        this.walk([ event ], current => {
            if (guarded.has(current) || !isAccessNode(current)) return;

            const { object, property } = current as AccessNode<DisChordNodeType, DisChordNode>;
            if (!isIdentificatorNode(object) || object.value !== name) return;

            const id = ValidateOptionalInjectedRule.Ids[property];
            const hint = id ? ` Para eso ya tienes '${id}'.` : '';

            this.fail(`'${name}' puede ser 'indefinido' en este evento: compruébalo con 'si (${name}) { ... }' antes de usar '${name}.${property}'.${hint}`, current);
        });
    }

    /**
     * @returns The nodes of the event that only run once `name` has been looked at.
     * @private
     */
    private guardedNodes (event: DisChordASTNode, name: string): Set<DisChordASTNode> {
        const guarded = new Set<DisChordASTNode>();
        const guard = (nodes: (DisChordASTNode | undefined)[]) => nodes.forEach(node => {
            if (node) walkAST<DisChordNodeType, DisChordNode>(node, inner => { guarded.add(inner); });
        });

        walkAST<DisChordNodeType, DisChordNode>(event, current => {
            if (current.type === TokenType.CONDICION) {
                const { test, consequent, alternate } = current as ConditionNode<DisChordNodeType, DisChordNode>;
                if (this.looksAt(test, name)) guard([ ...consequent, ...(Array.isArray(alternate) ? alternate : [ alternate ]) ]);
            }

            if (current.type === TokenType.INTENTO) guard((current as TryNode<DisChordNodeType, DisChordNode>).body);

            if (current.type === TokenType.EXPRESION_BINARIA) {
                const { left, operator, right } = current as BinaryExpressionNode<DisChordNodeType, DisChordNode>;
                if ([ '&&', '||', 'y', 'o' ].includes(operator) && this.looksAt(left, name)) guard([ right ]);
            }

            // after `si (no mensaje) { devolver }`, the rest of the block is safe
            const statements = StatementLists.of(current);
            const exit = statements.findIndex(statement => this.isEarlyReturn(statement, name));
            if (exit !== -1) guard(statements.slice(exit + 1));
        });

        return guarded;
    }

    /** Whether `node` uses `name` by itself (`si (mensaje)`), not only to read a member of it. */
    private looksAt (node: DisChordASTNode, name: string): boolean {
        const members = new Set<DisChordASTNode>();
        let found = false;

        walkAST<DisChordNodeType, DisChordNode>(node, current => {
            if (isAccessNode(current)) members.add((current as AccessNode<DisChordNodeType, DisChordNode>).object);
            else if (isIdentificatorNode(current) && (current as IdentificatorNode<DisChordNodeType>).value === name && !members.has(current)) found = true;
        });

        return found;
    }

    private isEarlyReturn (statement: DisChordASTNode, name: string): boolean {
        if (statement.type !== TokenType.CONDICION) return false;

        const { test, consequent } = statement as ConditionNode<DisChordNodeType, DisChordNode>;

        const last = consequent[consequent.length - 1]?.type;

        return (last === TokenType.Devolver || last === TokenType.LANZAMIENTO) && this.looksAt(test, name);
    }
}
