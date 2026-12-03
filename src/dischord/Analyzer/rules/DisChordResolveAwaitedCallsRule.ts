import { ResolveAwaitedCallsRule } from "../../../chord/Analyzer/rules/ResolveAwaitedCallsRule";
import { ChannelBlockName, ModerationBlockName, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType } from "../../types";

/**
 * Chord's `ResolveAwaitedCallsRule` plus dischord's own awaiting construct: `enviar mensaje` is
 * emitted as an `await`, so it follows the rule an awaited call does — an error in a function that
 * is not async (that it needs a command or an event around is checked by its own rule). The same goes for
 * the channel actions (`crear canal`, `editar canal`, `borrar canal`) and the moderation ones (`banear miembro`...), emitted as an `await` too.
 */
export class DisChordResolveAwaitedCallsRule extends ResolveAwaitedCallsRule<DisChordNodeType, DisChordNode> {
    /**
     * Why a dischord construct that is emitted as an `await` cannot go in a function that is not async. They all
     * need a command or an event around them, so that is where the advice to mark a function applies.
     */
    private static readonly AwaitedWhere = "espera una respuesta y solo puede usarse dentro de un comando o un evento (en una función declarada dentro de ellos, márcala con @asincrono)";

    /**
     * @override
     */
    protected override awaitingConstruct (node: DisChordASTNode): string | undefined {
        if (node.type === DisChordTokenType.CREAR_MENSAJE) return `'enviar mensaje' ${DisChordResolveAwaitedCallsRule.AwaitedWhere}`;
        if (node.type === DisChordTokenType.ACCION_CANAL) return `'${ChannelBlockName[node.action]}' ${DisChordResolveAwaitedCallsRule.AwaitedWhere}`;
        if (node.type === DisChordTokenType.ACCION_MODERACION) return `'${ModerationBlockName[node.action]}' ${DisChordResolveAwaitedCallsRule.AwaitedWhere}`;

        return undefined;
    }
}
