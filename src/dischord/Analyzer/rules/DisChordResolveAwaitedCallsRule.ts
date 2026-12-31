import { ResolveAwaitedCallsRule } from "../../../chord/Analyzer/rules/ResolveAwaitedCallsRule";
import { DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType } from "../../types";

/**
 * Chord's `ResolveAwaitedCallsRule` plus dischord's own awaiting construct: `enviar mensaje` is
 * emitted as an `await`, so it follows the rule an awaited call does — an error in a function that
 * is not async (that it needs a command or an event around is checked by its own rule). The same goes for
 * every action of `DiscordActions` (`crear canal`, `banear miembro`...), emitted as an `await` too.
 */
export class DisChordResolveAwaitedCallsRule extends ResolveAwaitedCallsRule<DisChordNodeType, DisChordNode> {
    /**
     * Why a dischord construct that is emitted as an `await` cannot go in a function that is not async. They all
     * need a command or an event around them, so that is where the advice to mark a function applies.
     */
    private static readonly AwaitedWhere = "espera una respuesta y solo puede usarse dentro de un comando, un evento o un componente (o en una función marcada con @asincrono)";

    /**
     * `servidores` is patched onto the client, which a function receives under any name.
     * @override
     */
    protected override isAsyncOnAnyReceiver (method: string): boolean {
        return method === 'servidores';
    }

    /**
     * The properties of a command and of a `recolector`: they end up in class fields and in callbacks that are not async.
     * @override
     */
    protected override declarativeParts (node: DisChordASTNode): DisChordASTNode[] {
        if (node.type === DisChordTokenType.CREAR_COMANDO) return Object.values(node.body.blocks);
        if (node.type === DisChordTokenType.CREAR_RECOLECTOR) return Object.values(node.methods.blocks);

        return [];
    }

    /**
     * @override
     */
    protected override awaitingConstruct (node: DisChordASTNode): string | undefined {
        if (node.type === DisChordTokenType.CREAR_MENSAJE) return `'enviar mensaje' ${DisChordResolveAwaitedCallsRule.AwaitedWhere}`;
        if (node.type === DisChordTokenType.MOSTRAR_MODAL) return `'mostrar modal' ${DisChordResolveAwaitedCallsRule.AwaitedWhere}`;
        if (node.type === DisChordTokenType.ACCION) return `'${node.action}' ${DisChordResolveAwaitedCallsRule.AwaitedWhere}`;

        return undefined;
    }
}
