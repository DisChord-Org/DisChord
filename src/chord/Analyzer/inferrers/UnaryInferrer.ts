import { ASTNode, BaseNode, TokenType, TokenTypeUnion, UnaryNode } from "../../model/types";
import { DataType, PrimitiveDataType } from "../../model/DataType";
import { SubInferrer } from "../SubInferrer";

/**
 * Infers a prefix operation: `tipo x` is a `texto` (the name of the type of `x`) and `-x` a `numero`. The negation
 * `no x` is inferred by `NoUnaryInferrer`.
 */
export class UnaryInferrer<T extends string, N extends BaseNode<T>> extends SubInferrer<T, N> {
    public static triggerToken: TokenTypeUnion<TokenType> | undefined = TokenType.UNARIO;

    public infer (node: ASTNode<T, N>): DataType | undefined {
        const operator = (node as UnaryNode<T, N>).operator;

        if (operator === TokenType.Menos) return PrimitiveDataType.Numero;

        return operator === TokenType.TIPO ? PrimitiveDataType.Texto : undefined;
    }
}
