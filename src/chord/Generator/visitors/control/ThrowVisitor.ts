import { BaseNode, TokenType, TokenTypeUnion, ThrowNode } from "../../../model/types";
import { errorHelper } from "../../../corelib";
import { SubGenerator } from "../../SubGenerator";

/**
 * Atomic SubGenerator compiling `lanzar`. What is thrown is always an `Error` or an object, so a
 * `capturar` can read its `mensaje`: a written text becomes `new Error(...)`, a `nuevo ...` is thrown as
 * it is, and any other value goes through the helper that looks at it when it runs.
 * @class ThrowVisitor
 * @extends {SubGenerator<T, N>}
 * @template {string} T - Extensible token type string vector.
 * @template {BaseNode<T>} N - Extensible abstract syntax tree node layout.
 */
export class ThrowVisitor<T extends string, N extends BaseNode<T>> extends SubGenerator<T, N> {
    public static triggerToken: TokenTypeUnion<TokenType> | undefined = TokenType.LANZAMIENTO;

    public visit(node: ThrowNode<T, N>): string {
        const value = this.parent.visit(node.object);

        if (ThrowVisitor.isText(node)) return `throw new Error(${value})`;
        if (ThrowVisitor.isNew(node)) return `throw ${value}`;

        return `throw ${errorHelper}(${value})`;
    }

    /** Whether what is thrown is a text written there. */
    public static isText<T extends string, N extends BaseNode<T>> (node: ThrowNode<T, N>): boolean {
        return node.object.type === TokenType.LITERAL && typeof (node.object as unknown as { value: unknown }).value === 'string';
    }

    /** Whether what is thrown is built there with `nuevo`. */
    public static isNew<T extends string, N extends BaseNode<T>> (node: ThrowNode<T, N>): boolean {
        return node.object.type === TokenType.Nuevo;
    }
}
