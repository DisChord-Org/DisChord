import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { TokenType } from "../../../chord/model/types";
import { DisChordMetadata } from "../../DisChordMetadata";
import { fieldKeys } from "../../../chord/BDOSchema";
import { ActionCheckScope, ActionFamilySpec, ActionNode, ActionProperty, ActionSpec, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType, EventNode, HandlerNode } from "../../types";
import { DiscordActions } from "../../tables/actions";
import { NodePredicates } from "../utils/NodePredicates";
import { CommandGuildSource, eventGuildSource } from "../../tables/mappings";

/**
 * Validates every action block (`crear canal`, `banear miembro`...) as its row of `DiscordActions`
 * says, and settles what the generator could not work out on its own:
 *
 *  - The block against the schema of its row (the one `ActionVisitor` resolves it with).
 *  - That it sits inside a command or an event: the call needs the `cliente` and, by default, the
 *    server of that context, which a function or the top level does not have.
 *  - The preventive barriers, for the actions that change the server (`writes`): none inside a loop
 *    (a mass creation, deletion, ban or kick), and none in the event it would set off again
 *    (`setsOff` of its row: `crear canal` in `canalCreado` would create channels forever).
 *  - The checks of its family and then its own (`editar canal` changes something, `obtener canal`
 *    names one channel, `usuario` can name a user, `borrarMensajes` is in range).
 *  - The server of the context, kept in the scope of the command or event for the generator
 *    (`DisChordMetadata.ContextServer`): the command's own, or the one carried by the event's
 *    first parameter that has one. An action that needs a server
 *    (`requiresServer`) and has neither its own `servidor` nor the context's is an error.
 */
export class ValidateActionsRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    private readonly validator = this.createBDOValidator();

    /** The command or event enclosing the node being visited, innermost last. */
    private readonly enclosing: HandlerNode[] = [];

    /** How many loops enclose the node being visited. */
    private loops = 0;

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        this.walkScoped(nodes, current => {
                if (NodePredicates.isScopeOwner(current)) {
                    this.enclosing.push(current);
                    this.markContextServer(current);
                }

                if (current.type === TokenType.BUCLE) this.loops++;
                if (current.type === DisChordTokenType.ACCION) this.validate(current as ActionNode);
            },
            current => {
                if (NodePredicates.isScopeOwner(current)) {
                    this.enclosing.pop();
                }

                if (current.type === TokenType.BUCLE) this.loops--;
            }
        );
    }

    /**
     * @private
     */
    private validate (node: ActionNode): void {
        const spec = DiscordActions.of(node.action);
        const family: ActionFamilySpec = DiscordActions.families[spec.family];
        const name = node.action;

        this.validator.validate(node.object, spec.schema);

        const context = this.enclosing[this.enclosing.length - 1];

        if (!context && !node.loose) this.fail(
            `'${name}' solo puede usarse dentro de un comando, un evento o un componente: necesita el cliente y el servidor de su contexto`,
            node.location
        );

        // the barriers are for what changes the server; reading in a loop only costs requests
        if (spec.writes) {
            if (this.loops > 0) this.fail(`'${name}' no puede usarse dentro de un bucle: ${family.loopPattern}`, node.location);

            if (context) this.assertNotSelfTriggering(context, node, spec);
        }

        const scope: ActionCheckScope = {
            get body () { return DiscordActions.bodyFields(spec.schema).flatMap(field => fieldKeys(field.key)); },
            infer: value => this.inferrer.infer(value)
        };

        [ ...family.checks, ...(spec.checks ?? []) ].forEach(check => {
            const message = check(node, scope);
            if (message !== undefined) this.fail(message, node.location);
        });

        const contextServer = this.context.symbolTable.getMetadata(DisChordMetadata.ContextServer);

        // a loose function gets the server from whoever calls it: the runtime refuses it without one
        if (!node.loose && this.requiresServer(spec, node) && !node.object.blocks[ActionProperty.Servidor] && contextServer === undefined) this.fail(
            `El evento '${(context as EventNode).name}' no trae un servidor: indica 'servidor' en '${name}'`,
            node.location
        );
    }

    /**
     * An event that performs the action which triggers it (or undoes what set it off) would run again for its own effect.
     * @private
     */
    private assertNotSelfTriggering (context: HandlerNode, node: ActionNode, spec: ActionSpec): void {
        if (context.type !== DisChordTokenType.EVENTO) return;

        const event = (context as EventNode).name;

        if (spec.setsOff?.some(set => set === event)) this.fail(
            `'${node.action}' dentro del evento '${event}' lo dispararía a sí mismo una y otra vez`,
            node.location
        );
    }

    /**
     * Whether the action, as written, needs a server: always, never, or when the block declares a property.
     * @private
     */
    private requiresServer (spec: ActionSpec, node: ActionNode): boolean {
        const requires = spec.requiresServer;

        return typeof requires === 'boolean' ? requires : node.object.blocks[requires.whenGiven] !== undefined;
    }

    /**
     * Keeps the server of `context` (the command's own, or the one its event carries, if any) in its
     * scope, which is the current one, for the generator and for the check of the actions that need one.
     * @private
     */
    private markContextServer (context: HandlerNode): void {
        const guild = context.type === DisChordTokenType.CREAR_COMANDO ? CommandGuildSource
            : context.type === DisChordTokenType.CREAR_COMPONENTE ? 'servidorId'
            : eventGuildSource((context as EventNode).name);

        if (guild !== undefined) this.context.symbolTable.setMetadata(DisChordMetadata.ContextServer, guild);
    }
}
