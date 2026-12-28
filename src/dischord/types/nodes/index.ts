import { ASTNode, ODBNode, TokenType } from "../../../chord/model/types";
import type { CommandNode, ComponentNode, EventNode, StartBotNode } from "./architectural";
import type { ButtonDeclarationNode, ContainerDeclarationNode, EmbedDeclarationNode, MenuDeclarationNode, ModalDeclarationNode } from "./components";
import type { ActionNode, CollectorNode, MessageNode, ShowModalNode } from "./features";

export * from "./architectural";
export * from "./components";
export * from "./features";

/**
 * Registry of high-level syntactic syntax structures for DisChord bots.
 */
export const DisChordTokenType = {
    Comando: 'comando',
    Componente: 'componente',
    Evento: 'evento',
    Enviar: 'enviar',
    Recolector: 'recolector',
    Encender: 'encender',
    Bot: 'bot',

    Embed: 'embed',
    Boton: 'boton',
    Canal: 'canal',
    Modal: 'modal',
    Menu: 'menu',
    Contenedor: 'contenedor',
    Mostrar: 'mostrar',

    ENCENDER_BOT: 'EncenderBot',
    EVENTO: 'Evento',
    CREAR_COMANDO: 'CrearComando',
    CREAR_COMPONENTE: 'CrearComponente',
    CREAR_MENSAJE: 'CrearMensaje',
    ACCION: 'Accion',
    CREAR_RECOLECTOR: 'CrearRecolector',
    CREAR_EMBED: 'CrearEmbed',
    CREAR_BOTON: 'CrearBoton',
    CREAR_MODAL: 'CrearModal',
    CREAR_MENU: 'CrearMenu',
    CREAR_CONTENEDOR: 'CrearContenedor',
    MOSTRAR_MODAL: 'MostrarModal'
} as const;

/** Extract the literal string values */
export type DisChordTokenType = typeof DisChordTokenType[keyof typeof DisChordTokenType];

/**
 * Unified node type classification combining core Chord tokens and high-level DisChord bot extensions.
 */
export type DisChordNodeType = TokenType | DisChordTokenType;

/** Explicit local evaluation bindings mapping DisChord abstract tree branches */
export type DisChordNode =
    | StartBotNode
    | EventNode
    | CommandNode
    | ComponentNode
    | ModalDeclarationNode
    | MenuDeclarationNode
    | ContainerDeclarationNode
    | ShowModalNode
    | MessageNode
    | ActionNode
    | CollectorNode
    | EmbedDeclarationNode
    | ButtonDeclarationNode;

/** Specialized variant resolving highly encapsulated Object Data Block syntax layouts for Discord payloads */
export type DisChordODBNode = ODBNode<DisChordNodeType, DisChordNode>;

/** Comprehensive root syntax tree union linking base Chord grammar nodes seamlessly with DisChord modules */
export type DisChordASTNode = ASTNode<DisChordNodeType, DisChordNode>;

/**
 * Kinds of name DisChord's own constructs declare, besides the ones of `DeclarationKind`.
 * @type {const}
 */
export const DisChordDeclarationKind = {
    Command: 'command',
    Component: 'component',
    Modal: 'modal',
    Menu: 'menu',
    Container: 'container',
    Event: 'event',
    Button: 'button',
    Embed: 'embed'
} as const;
