import type { BaseNode } from "../../../chord/model/types";
import type { DisChordNodeType, DisChordODBNode, DisChordTokenType } from ".";

/**
 * Syntactic node for an embed value: `embed <Nombre> { ... }`. Always generates a plain
 * `new Embed()...` expression (never self-wraps in a variable) — when written as its own
 * top-level statement (`nuevo embed <Nombre> { ... }`), `DisChordStatementParser` wraps it in a
 * regular `VariableNode` so `<Nombre>` becomes reusable; when written inline as a value (e.g. as
 * the `embed` property of an `enviar mensaje {}`), it's used as-is. See
 * `UnreservedComponentDeclarations` for how `embed <Nombre> {` gets dispatched here in the first
 * place, without `embed` being a reserved keyword.
 * @interface EmbedDeclarationNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface EmbedDeclarationNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.CREAR_EMBED;
    name: string;
    body: DisChordODBNode;
}

/**
 * Syntactic node for a button value: `boton <Nombre> { ... }`. Same shape and lifecycle as
 * `EmbedDeclarationNode` — always generates a plain `new Button()...` expression; gets wrapped in
 * a `VariableNode` by `DisChordStatementParser` only when reached at statement level.
 * @interface ButtonDeclarationNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface ButtonDeclarationNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.CREAR_BOTON;
    name: string;
    body: DisChordODBNode;
}

/**
 * Syntactic node for a form: `modal <Nombre> { ... }`. Same lifecycle as `EmbedDeclarationNode`;
 * generates a `new Modal()...` expression.
 * @interface ModalDeclarationNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface ModalDeclarationNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.CREAR_MODAL;
    name: string;
    body: DisChordODBNode;
}

/**
 * Syntactic node for a selection menu: `menu <Nombre> { ... }`. Same lifecycle as
 * `EmbedDeclarationNode`; generates a `new StringSelectMenu()...` expression.
 * @interface MenuDeclarationNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface MenuDeclarationNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.CREAR_MENU;
    name: string;
    body: DisChordODBNode;
}

/**
 * Syntactic node for a container of the components v2: `contenedor <Nombre> { ... }`. Same
 * lifecycle as `EmbedDeclarationNode`; generates a `new Container()...` expression.
 * @interface ContainerDeclarationNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface ContainerDeclarationNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.CREAR_CONTENEDOR;
    name: string;
    body: DisChordODBNode;
}
