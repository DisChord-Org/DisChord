import type { BaseNode } from "../../../chord/model/types";
import type { DisChordASTNode, DisChordNodeType, DisChordODBNode, DisChordTokenType } from ".";

/**
 * Syntactic node representing the core bot engine initialization block.
 * Maps directly to your standard user runtime structure: "encender bot { token 'mitoken' }"
 * @interface StartBotNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface StartBotNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.ENCENDER_BOT;
    object: DisChordODBNode;
}

/**
 * Syntactic node intercepting high-level Discord gateway connection API hooks.
 * @interface EventNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface EventNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.EVENTO;
    name: string;
    body: DisChordASTNode[];
    /** It keeps its context for the loose functions its code may call. */
    providesContext?: boolean;
}

/**
 * Syntactic node mapping standard chat input framework registration descriptors.
 * @interface CommandNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface CommandNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.CREAR_COMANDO;
    value: string;
    body: DisChordODBNode;
    /** It keeps its context for the loose functions its code may call. */
    providesContext?: boolean;
}

/** What a `componente` answers to. */
export const ComponentKinds = [ 'boton', 'menu', 'modal' ] as const;

/**
 * Syntactic node for the persistent handler of a button, a menu or a modal:
 * `componente <boton|menu|modal> <Nombre> { ... }`.
 * @interface ComponentNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface ComponentNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.CREAR_COMPONENTE;
    kind: typeof ComponentKinds[number];
    name: string;
    body: DisChordODBNode;
    /** `comoBot verdadero`: its actions do not ask whoever pressed for any permission (set by the analyzer). */
    asBot?: boolean;
    /** It keeps its context for the loose functions its code may call. */
    providesContext?: boolean;
}

/** A declaration that handles something of Discord: its body is a scope with names of its own. */
export type HandlerNode = CommandNode | EventNode | ComponentNode;
