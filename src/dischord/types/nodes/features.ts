import type { BaseNode } from "../../../chord/model/types";
import type { DiscordAction } from "../actions";
import type { DisChordASTNode, DisChordNodeType, DisChordODBNode, DisChordTokenType } from ".";

/**
 * Syntactic node encapsulating message composition routines tracking channel outputs pipelines.
 * @interface MessageNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface MessageNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.CREAR_MENSAJE;
    object: DisChordODBNode;
    /** Written in a function outside every handler: it takes the context of whoever called it. */
    loose?: boolean;
}

/**
 * Syntactic node for every Discord action block, `<verbo> <objeto> { ... }` (`crear canal`,
 * `banear miembro`...): one node for all of them, which differ only in the row of `DiscordActions`
 * their `action` names, and so in the schema their block is checked against and the call generated.
 * @interface ActionNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface ActionNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.ACCION;
    action: DiscordAction;
    object: DisChordODBNode;
    /** Written in a function outside every handler: it takes the context of whoever called it. */
    loose?: boolean;
}

/**
 * Syntactic node defining dynamic runtime component interaction framework interceptors.
 * @interface CollectorNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface CollectorNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.CREAR_RECOLECTOR;
    variable: DisChordASTNode;
    methods: DisChordODBNode;
}

/**
 * Syntactic node for `mostrar modal <Nombre>`.
 * @interface ShowModalNode
 * @extends BaseNode<DisChordNodeType>
 */
export interface ShowModalNode extends BaseNode<DisChordNodeType> {
    type: typeof DisChordTokenType.MOSTRAR_MODAL;
    modal: DisChordASTNode;
    /** Whether the interaction is the context's, as in the code of a command (set by the analyzer). */
    fromCommand?: boolean;
    /** The variable that holds the interaction when it is not `interaccion`: the one of a collector callback (set by the analyzer). */
    interaction?: string;
}
