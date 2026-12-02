import { AnalysisRule } from "../AnalysisRule";
import { AccessNodeByIndex, ASTNode, BaseNode, LiteralNode, PrimitiveType, TokenType } from "../../model/types";
import { DataType, PrimitiveDataType, TupleDataType } from "../../model/DataType";

/**
 * Rejects the accesses by index that can never be valid:
 * - to a tuple (`par[5]`, `par[-1]`, read or written) whose literal index is negative or past its end: a tuple has a fixed
 *   length. An index that isn't a literal number is not checked, and neither is the access to a list,
 *   whose length isn't known.
 * - to a text (`t["x"]`, `t[1.5]`, `t[clave]` with `clave` a text) with an index that is not an
 *   integer: a text is indexed by position, and its length isn't checked. An index of unknown type is
 *   accepted. The position counts UTF-16 code units, as in JavaScript, so `t[1]` of `"a👍b"` is half
 *   of the emoji (see `Texto.caracteres` to index by character).
 *
 * Runs after every variable's type is resolved, walking the tree with the same scopes as the earlier
 * passes.
 */
export class ValidateIndexAccessRule<T extends string, N extends BaseNode<T>> extends AnalysisRule<T, N> {
    /**
     * @override
     */
    check (nodes: ASTNode<T, N>[]): void {
        this.walkScoped(nodes, current => {
            if (current.type === TokenType.ACCESO_POR_INDICE) {
                const access = current as AccessNodeByIndex<T, N>;
                const receiverType = this.inferrer.infer(access.object);

                this.validateTupleIndex(access, receiverType);
                this.validateTextIndex(access, receiverType);
            }
        });
    }

    /**
     * @throws {DisChordError} If the receiver is a text and the index is a literal that is not an integer, or its known type is not `numero`.
     * @private
     */
    private validateTextIndex (access: AccessNodeByIndex<T, N>, receiverType: DataType | undefined): void {
        if (!PrimitiveDataType.is(receiverType, PrimitiveType.Texto)) return;

        const literal = access.index.type === TokenType.LITERAL ? (access.index as LiteralNode<T>).value : undefined;
        const invalid = literal !== undefined
            ? typeof literal !== 'number' || !Number.isInteger(literal)
            : this.isKnownNonNumber(access);

        if (invalid) this.fail(`El índice de un texto debe ser un número entero`, access);
    }

    /**
     * @returns {boolean} Whether the index of the access has a known type other than `numero`.
     * @private
     */
    private isKnownNonNumber (access: AccessNodeByIndex<T, N>): boolean {
        const indexType = this.inferrer.infer(access.index);

        return indexType !== undefined && !PrimitiveDataType.Numero.isAssignableFrom(indexType);
    }

    /**
     * @throws {DisChordError} If the index is a literal number that is negative, or at or past the end of the tuple.
     * @private
     */
    private validateTupleIndex (access: AccessNodeByIndex<T, N>, receiverType: DataType | undefined): void {
        if (access.index.type !== TokenType.LITERAL) return;

        const position = (access.index as LiteralNode<T>).value;
        if (typeof position !== 'number' || !Number.isInteger(position)) return;

        if (!(receiverType instanceof TupleDataType) || (position >= 0 && position < receiverType.elements.length)) return;

        const length = receiverType.elements.length;

        this.fail(`El índice ${position} está fuera de rango: la tupla tiene ${length} elemento(s) (índices del 0 al ${length - 1})`, access);
    }
}
