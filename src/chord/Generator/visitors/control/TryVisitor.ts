import { BaseNode, TokenType, TokenTypeUnion, TryNode } from "../../../model/types";
import { SubGenerator } from "../../SubGenerator";

/**
 * Atomic SubGenerator compiling `intentar { ... } capturar error { ... }` into a `try`/`catch`.
 * The awaited calls of the tried body keep their `await` inside the `try`, so a rejection is caught.
 * Blocks are indented by four spaces.
 * @class TryVisitor
 * @extends {SubGenerator<T, N>}
 * @template {string} T - Extensible token type string vector.
 * @template {BaseNode<T>} N - Extensible abstract syntax tree node layout.
 */
export class TryVisitor<T extends string, N extends BaseNode<T>> extends SubGenerator<T, N> {
    /**
     * The node type string that triggers the activation of this specific sub-generator.
     * @public
     * @static
     */
    public static triggerToken: TokenTypeUnion<TokenType> | undefined = TokenType.INTENTO;

    /**
     * Transpiles an `intentar` node.
     * @param {TryNode<T, N>} node - The `intentar` with its `capturar`.
     * @returns {string} The `try { ... } catch (error) { ... }` statement, or `catch { ... }` when the error has no name.
     * @public
     */
    public visit(node: TryNode<T, N>): string {
        const body = this.renderBlock(node.body);
        const handler = this.renderBlock(node.handler.body);
        const binding = node.handler.param === undefined ? '' : ` (${node.handler.param})`;

        return `try {\n${body}\n} catch${binding} {\n${handler}\n}`;
    }
}
