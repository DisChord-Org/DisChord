import { ASTNode, BaseNode, TokenType } from "../../model/types";

/**
 * Finds the statements a node holds directly, whatever node it is: the body of a function, a loop or a
 * command, or the two branches of a condition.
 */
export class StatementLists {
    /** The keys of a node that hold a sequence of statements. */
    private static readonly Keys: readonly string[] = ['body', 'consequent', 'alternate'];

    /**
     * @param {ASTNode<T, N>} node - Any node of the tree.
     * @returns {ASTNode<T, N>[]} Its statements in the order they are written; none if it holds no block.
     */
    public static of<T extends string, N extends BaseNode<T>> (node: ASTNode<T, N>): ASTNode<T, N>[] {
        // the elements of a list are held in a `body` too, and they are not statements
        if (node.type === TokenType.LISTA) return [];

        const fields = node as unknown as Record<string, unknown>;

        return StatementLists.Keys.flatMap(key => {
            const list = fields[key];
            return Array.isArray(list) ? list as ASTNode<T, N>[] : [];
        });
    }
}
