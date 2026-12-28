import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType, MessageNode } from "../../types";
import { MessageSchema } from "../../tables/schemas";
import { NodePredicates } from "../utils/NodePredicates";

/**
 * Validates every `enviar mensaje { ... }` block:
 *
 *  - Against {@link MessageSchema}, the schema `MessageVisitor` resolves it with. Its own
 *    properties are all optional, so what this catches is a property the block does not take
 *    (`contnido`): without the check it would be ignored and the message sent empty. `boton` and
 *    `embed` are the schema's pass-through keys, validated by the rules of their own.
 *  - That it sits inside a command or an event. The generated call uses the `ctx` those two
 *    declare (the client and the context to reply in), which a function or the top level does not
 *    have: it would fail with a `ReferenceError` when run.
 */
export class ValidateMessagesRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    private readonly validator = this.createBDOValidator();

    /** How many commands or events enclose the node being visited. */
    private enclosing = 0;

    /** How many events enclose it: they have no interaction to answer in private. */
    private events = 0;

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        this.walkScoped(nodes, current => {
                if (NodePredicates.isScopeOwner(current)) this.enclosing++;
                if (current.type === DisChordTokenType.EVENTO) this.events++;
                if (current.type === DisChordTokenType.CREAR_MENSAJE) this.validate(current as MessageNode);
            },
            current => {
                if (NodePredicates.isScopeOwner(current)) this.enclosing--;
                if (current.type === DisChordTokenType.EVENTO) this.events--;
            }
        );
    }

    /**
     * @private
     */
    private validate (node: MessageNode): void {
        this.validator.validate(node.object, MessageSchema);

        if (this.enclosing === 0 && !node.loose) this.fail(
            "'enviar mensaje' solo puede usarse dentro de un comando, un evento o un componente: necesita el cliente y el contexto donde responder",
            node.location
        );

        const hidden = node.object.blocks['privado'];
        if (!hidden) return;

        if (this.events > 0) this.fail("'privado' solo vale al responder a un comando o a un componente: en un evento no hay a quién contestar en privado", hidden.location);

        const target = [ 'canal', 'usuario' ].find(key => node.object.blocks[key]);
        if (target) this.fail(`Un mensaje 'privado' es la respuesta a quien ejecuta: no admite '${target}'`, hidden.location);
    }
}
