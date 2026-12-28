import { AccessNode, ASTNode, BaseNode, CallNode, ClassNode, FunctionNode, IdentificatorNode, ImportNode, ListNode, PropertyNode, SyntaxFunction, TokenType, VariableNode } from "./model/types";

/**
 * Type guards for `ASTNode`. `ASTNode` is a union that ends in the extensible `N`, whose `type`
 * can be anything, so comparing `node.type` against a `TokenType` never narrows it by itself.
 * These guards do that narrowing once, so callers don't need `as unknown as` casts.
 */

/**
 * @param {ASTNode<T, N>} node - Node to check.
 * @returns {boolean} `true` if the node is a property access (`objeto.propiedad`).
 */
export function isAccessNode<T extends string, N extends BaseNode<T>> (node: ASTNode<T, N>): node is AccessNode<T, N> {
    return node.type === TokenType.ACCESO;
}

/**
 * @param {ASTNode<T, N>} node - Node to check.
 * @returns {boolean} `true` if the node is a call (`f(...)`).
 */
export function isCallNode<T extends string, N extends BaseNode<T>> (node: ASTNode<T, N>): node is CallNode<T, N> {
    return node.type === TokenType.LLAMADA;
}

/**
 * @param {ASTNode<T, N>} node - Node to check.
 * @returns {boolean} `true` if the node is a call to `rango` (`rango(5)`), the syntax function that a `para` turns into a counted loop.
 */
export function isRangeCall<T extends string, N extends BaseNode<T>> (node: ASTNode<T, N>): node is CallNode<T, N> {
    return isCallNode(node) && isIdentificatorNode(node.object) && node.object.value === SyntaxFunction.Rango;
}

/**
 * @param {ASTNode<T, N>} node - Node to check.
 * @returns {boolean} `true` if the node is an identifier.
 */
export function isIdentificatorNode<T extends string, N extends BaseNode<T>> (node: ASTNode<T, N>): node is IdentificatorNode<T> {
    return node.type === TokenType.IDENTIFICADOR;
}

/**
 * @param {ASTNode<T, N>} node - Node to check.
 * @returns {boolean} `true` if the node is an import statement.
 */
export function isImportNode<T extends string, N extends BaseNode<T>> (node: ASTNode<T, N>): node is ImportNode<T> {
    return node.type === TokenType.Importar;
}

/**
 * @param {ASTNode<T, N>} node - Node to check.
 * @returns {boolean} `true` if the node is a class declaration.
 */
export function isClassNode<T extends string, N extends BaseNode<T>> (node: ASTNode<T, N>): node is ClassNode<T, N> {
    return node.type === TokenType.Clase;
}

/**
 * @param {ASTNode<T, N>} node - Node to check.
 * @returns {boolean} `true` if the node is a function declaration.
 */
export function isFunctionNode<T extends string, N extends BaseNode<T>> (node: ASTNode<T, N>): node is FunctionNode<T, N> {
    return node.type === TokenType.Funcion;
}

/**
 * @param {ASTNode<T, N>} node - Node to check.
 * @returns {boolean} `true` if the node is a variable declaration.
 */
export function isVariableNode<T extends string, N extends BaseNode<T>> (node: ASTNode<T, N>): node is VariableNode<T, N> {
    return node.type === TokenType.VARIABLE;
}

/**
 * @param {ASTNode<T, N>} node - Node to check.
 * @returns {boolean} `true` if the node is a class property declaration.
 */
export function isPropertyNode<T extends string, N extends BaseNode<T>> (node: ASTNode<T, N>): node is PropertyNode<T, N> {
    return node.type === TokenType.PROPIEDAD;
}

/**
 * @param {ASTNode<T, N>} node - A value that is written once or as a list.
 * @returns {ASTNode<T, N>[]} Its values: the ones of the list, or itself.
 */
export function listItems<T extends string, N extends BaseNode<T>> (node: ASTNode<T, N>): ASTNode<T, N>[] {
    return node.type === TokenType.LISTA ? (node as ListNode<T, N>).body : [ node ];
}
