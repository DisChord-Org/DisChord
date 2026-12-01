import { AnalysisRule } from "../AnalysisRule";
import { ASTNode, BaseNode, TokenType } from "../../model/types";
import { walkAST } from "../../walkAST";

/**
 * Rejects a statement that is only a value or an operation whose result is thrown away: `var u es 1 2 3`
 * (which is `var u es 1` and then the values `2` and `3`), `x igual 4` written as if it assigned, or a name
 * alone. The generated JavaScript is valid and does nothing, so the mistake (a missing operator, `igual` for
 * `es`) would only show as a program that does not do what it says.
 *
 * Only what has no effect is rejected: an operation that contains a call, a `nuevo` or an assignment
 * somewhere (`a y guardar()`, which runs `guardar` only when `a` holds) is a statement on purpose.
 *
 * Needs nothing but the tree, like the other checks that read the shape of the code.
 */
export class ValidateUselessStatementsRule<T extends string, N extends BaseNode<T>> extends AnalysisRule<T, N> {
    /** The keys of a node that hold a sequence of statements. */
    private static readonly StatementLists: readonly string[] = ['body', 'consequent', 'alternate'];

    /** The statements that are a plain value: they do nothing at all. */
    private static readonly Values: ReadonlySet<string> = new Set([ TokenType.LITERAL, TokenType.IDENTIFICADOR, TokenType.LISTA ]);

    /** The statements that are an operation, which does nothing unless something in it has an effect. */
    private static readonly Operations: ReadonlySet<string> = new Set([ TokenType.EXPRESION_BINARIA, TokenType.UNARIO, TokenType.NO_UNARIO ]);

    /** What makes an operation do something: a call, a creation, or storing a value. */
    private static readonly Effects: ReadonlySet<string> = new Set([ TokenType.LLAMADA, TokenType.Nuevo, TokenType.ASIGNACION ]);

    /**
     * @override
     */
    check (nodes: ASTNode<T, N>[]): void {
        nodes.forEach(node => this.validate(node));

        this.walkScoped(nodes, node => {
            // the elements of a list are held in a `body` too, and they are not statements
            if (node.type === TokenType.LISTA) return;

            const fields = node as unknown as Record<string, unknown>;

            ValidateUselessStatementsRule.StatementLists.forEach(key => {
                const list = fields[key];

                if (Array.isArray(list)) list.forEach(child => this.validate(child as ASTNode<T, N>));
            });
        });
    }

    /**
     * @throws {DisChordError} If the statement is a value or an operation with no effect.
     * @private
     */
    private validate (statement: ASTNode<T, N>): void {
        if (ValidateUselessStatementsRule.Values.has(statement.type)) {
            this.fail(`Un valor suelto no hace nada como sentencia. Si querías juntar valores, pon un operador entre ellos (1 mas 2); si querías guardar uno, usa 'es' (x es 4)`, statement);
        }

        if (ValidateUselessStatementsRule.Operations.has(statement.type) && !this.hasEffect(statement)) {
            this.fail(`Esta operación no hace nada: su resultado no se usa. Si querías guardar un valor, usa 'es' (x es 4); 'igual' solo compara`, statement);
        }
    }

    private hasEffect (operation: ASTNode<T, N>): boolean {
        let found = false;

        walkAST(operation, node => {
            if (ValidateUselessStatementsRule.Effects.has(node.type)) found = true;
        });

        return found;
    }
}
