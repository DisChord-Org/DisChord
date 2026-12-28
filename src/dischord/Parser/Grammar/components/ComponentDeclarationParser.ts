import { MenuDeclarationNode, ContainerDeclarationNode, ModalDeclarationNode, ButtonDeclarationNode, DisChordNode, DisChordNodeType, EmbedDeclarationNode } from "../../../types";
import { defaultCustomId } from "../utils/defaultCustomId";
import { TokenType, TokenTypeUnion } from "../../../../chord/model/types";
import { SubParser } from "../../../../chord/Parser/SubParser";

/**
 * Base of the parsers of the components declared with an unreserved word: `<Nombre> { ... }`, reached
 * after the caller already matched the word (`embed`, `boton`) and consumed it — see
 * `UnreservedComponentDeclarations`. The body is parsed by `BDOParser`, so the property syntax is
 * identical to the anonymous inline form (`embed { titulo "..." }`).
 *
 * Always produces the bare declaration node — it does not decide whether the result should be bound
 * to a reusable name; that's `DisChordStatementParser`'s job, since only it knows whether this was
 * reached from a top-level statement position or nested as an expression value.
 */
export default abstract class ComponentDeclarationParser<D extends EmbedDeclarationNode | ButtonDeclarationNode | ModalDeclarationNode | ContainerDeclarationNode | MenuDeclarationNode> extends SubParser<DisChordNodeType, DisChordNode> {
    /** Recognized by its word, not by a reserved token. */
    static triggerToken: DisChordNodeType | undefined = undefined;

    /**
     * Collection of reserved keywords these sub-parsers register (none: see the class).
     */
    static keywords: TokenTypeUnion<DisChordNodeType>[] = [];

    /** The type of the node the declaration produces. */
    protected abstract readonly nodeType: D['type'];

    /** The kind of name it declares. */
    protected abstract readonly declarationKind: string;

    /** The error when the name is missing. */
    protected abstract readonly missingNameMessage: string;

    /** Whether a body with no `id` takes the one of its name. */
    protected readonly defaultsId: boolean = false;

    /**
     * Parses the declaration.
     * @returns {D} The AST node representing the component.
     */
    parse (): D {
        // the word of the component, already consumed by the dispatcher
        const start = this.peek('prev');
        const name = this.declare(this.declarationKind, this.consume(TokenType.IDENTIFICADOR, this.missingNameMessage));
        const body = this.parseBDO();

        const node = this.createNode<EmbedDeclarationNode | ButtonDeclarationNode | ModalDeclarationNode | ContainerDeclarationNode | MenuDeclarationNode>({ type: this.nodeType, name, body }, start) as D;
        if (this.defaultsId) defaultCustomId(node.body, node.name, node);

        return node;
    }
}
