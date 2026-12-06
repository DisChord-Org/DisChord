import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { TokenType } from "../../../chord/model/types";
import { fieldKeys } from "../../../chord/BDOSchema";
import { ActionCheckScope, ActionFamilySpec, ActionNode, ActionProperty, ActionSpec, CommandNode, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType, EventNode } from "../../types";
import { DiscordActions } from "../../tables/actions";
import { NodePredicates } from "../NodePredicates";
import { CommandGuildSource, EventSelfTriggers, eventGuildSource } from "../../tables/mappings";

/**
 * Validates every action block (`crear canal`, `banear miembro`...) as its row of `DiscordActions`
 * says, and settles what the generator could not work out on its own:
 *
 *  - The block against the schema of its row (the one `ActionVisitor` resolves it with).
 *  - That it sits inside a command or an event: the call needs the `cliente` and, by default, the
 *    server of that context, which a function or the top level does not have.
 *  - The preventive barriers, for the actions that change the server (`writes`): none inside a loop
 *    (a mass creation, deletion, ban or kick), and none in the event it would set off again
 *    (`EventSelfTriggers`: `crear canal` in `canalCreado` would create channels forever).
 *  - The checks of its family and then its own (`editar canal` changes something, `obtener canal`
 *    names one channel, `usuario` can name a user, `borrarMensajes` is in range).
 *  - The server of the context, written on the node as `guild`: the command's own, or the one
 *    carried by the event's first parameter that has one. An action that needs a server
 *    (`requiresServer`) and has neither its own `servidor` nor the context's is an error.
 */
export class ValidateActionsRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    private readonly validator = this.createBDOValidator();

    /** The command or event enclosing the node being visited, innermost last. */
    private readonly enclosing: (CommandNode | EventNode)[] = [];

    /** How many loops enclose the node being visited. */
    private loops = 0;

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        this.walkScoped(nodes, current => {
                if (NodePredicates.isScopeOwner(current)) {
                    this.enclosing.push(current as CommandNode | EventNode);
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

        if (!context) this.fail(
            `'${name}' solo puede usarse dentro de un comando o un evento: necesita el cliente y el servidor de su contexto`,
            node.location
        );

        // the barriers are for what changes the server; reading in a loop only costs requests
        if (spec.writes) {
            if (this.loops > 0) this.fail(`'${name}' no puede usarse dentro de un bucle: ${family.loopPattern}`, node.location);

            this.assertNotSelfTriggering(context, node);
        }

        const scope: ActionCheckScope = {
            get body () { return DiscordActions.bodyFields(spec.schema).flatMap(field => fieldKeys(field.key)); },
            infer: value => this.inferrer.infer(value)
        };

        [ ...family.checks, ...(spec.checks ?? []) ].forEach(check => {
            const message = check(node, scope);
            if (message !== undefined) this.fail(message, node.location);
        });

        node.guild = this.guildOf(context);

        if (this.requiresServer(spec, node) && !node.object.blocks[ActionProperty.Servidor] && node.guild === undefined) this.fail(
            `El evento '${(context as EventNode).name}' no trae un servidor: indica 'servidor' en '${name}'`,
            node.location
        );
    }

    /**
     * An event that performs the action which triggers it (or undoes what set it off) would run again for its own effect.
     * @private
     */
    private assertNotSelfTriggering (context: CommandNode | EventNode, node: ActionNode): void {
        if (context.type !== DisChordTokenType.EVENTO) return;

        const event = (context as EventNode).name;

        if (EventSelfTriggers[event]?.includes(node.action)) this.fail(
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
     * The server of `context`, or `undefined` when it carries none.
     * @private
     */
    private guildOf (context: CommandNode | EventNode): string | undefined {
        if (context.type === DisChordTokenType.CREAR_COMANDO) return CommandGuildSource;

        return eventGuildSource((context as EventNode).name);
    }
}
