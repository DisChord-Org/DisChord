import { AnalysisRule } from "../AnalysisRule";
import { ASTNode, AssignmentNode, BaseNode, ConditionNode, TokenType } from "../../model/types";

/**
 * Rejects a condition that is an assignment: `si (x es 5)`. In Spanish `x es 5` reads as a comparison, but
 * `es` stores the value, so the JavaScript would be `if ((x = 5))`, always true for a truthy value and
 * overwriting `x`. The comparison is `igual`: `si (x igual 5)`. An assignment nested in a larger
 * expression is left alone.
 *
 * Needs nothing but the tree; runs with the other checks that read the shape of the code.
 */
export class ValidateConditionAssignmentsRule<T extends string, N extends BaseNode<T>> extends AnalysisRule<T, N> {
    /**
     * @override
     */
    check (nodes: ASTNode<T, N>[]): void {
        this.walkScoped(nodes, node => {
            if (node.type !== TokenType.CONDICION) return;

            const test = (node as ConditionNode<T, N>).test;

            if (test.type === TokenType.ASIGNACION) {
                this.fail(`La condición de 'si' es una asignación: 'es' guarda un valor y no compara. Para comparar usa 'igual': si (x igual 5)`, (test as AssignmentNode<T, N>).left);
            }
        });
    }
}
