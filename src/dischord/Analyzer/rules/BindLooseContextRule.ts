import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { SharedModuleImporter } from "../../../chord/Analyzer/utils/SharedModuleImporter";
import { ImportedModule } from "../../../chord/ImportedModule";
import { CallNode, FunctionNode, ImportNode, TokenType } from "../../../chord/model/types";
import { isIdentificatorNode } from "../../../chord/ast.guards";
import { ActionNode, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType, MessageNode } from "../../types";
import { looseContextModule } from "../../corelib";
import { DiscordActions } from "../../tables/actions";
import { NodePredicates } from "../utils/NodePredicates";

/** What a loose function calls and, if it changes the server, why that can not be done in series. */
interface LooseFunction {
    readonly calls: Map<string, CallNode<DisChordNodeType, DisChordNode>>;
    writes?: string;
}

/**
 * Lets an action or an `enviar mensaje` be written in a function outside every command, event and component:
 * it marks them `loose`, so they take the context of whoever called the function when it runs, and marks
 * `providesContext` the handlers that have to keep theirs for it (the ones of a file that has such a
 * function or imports from another file of the bot).
 *
 * The loop barrier follows the calls of the file: calling, inside a loop, a function that changes the server
 * is rejected too, and so is one that calls itself. Between files only the quota limits it.
 */
export class BindLooseContextRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    private readonly sharedModules = new SharedModuleImporter(this.context);

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        const handlers: DisChordASTNode[] = [];
        /** What each loose function calls, and whether it changes the server itself. */
        const functions = new Map<string, LooseFunction>();
        const loopCalls: CallNode<DisChordNodeType, DisChordNode>[] = [];
        const open: string[] = [];
        let inHandler = 0;
        let loops = 0;
        let loose = false;

        const isLooseFunction = (node: DisChordASTNode): node is DisChordASTNode & FunctionNode<DisChordNodeType, DisChordNode> =>
            node.type === TokenType.Funcion && !(node as FunctionNode<DisChordNodeType, DisChordNode>).metadata.isMethod
            && !(node as FunctionNode<DisChordNodeType, DisChordNode>).metadata.isConstructor;

        this.walk(nodes, current => {
                if (NodePredicates.isScopeOwner(current)) {
                    handlers.push(current);
                    inHandler++;
                }

                if (inHandler === 0 && isLooseFunction(current)) {
                    open.push(current.id);
                    functions.set(current.id, { calls: new Map() });
                }

                if (current.type === TokenType.BUCLE) loops++;

                if (current.type === TokenType.LLAMADA) {
                    const call = current as CallNode<DisChordNodeType, DisChordNode>;
                    if (loops > 0) loopCalls.push(call);
                    if (isIdentificatorNode(call.object)) {
                        const name = call.object.value;
                        // a nested function is credited too, so one that calls itself is seen
                        open.forEach(id => functions.get(id)!.calls.set(name, call));
                    }
                }

                if (open.length && (current.type === DisChordTokenType.ACCION || current.type === DisChordTokenType.CREAR_MENSAJE)) {
                    (current as ActionNode | MessageNode).loose = true;
                    loose = true;

                    if (current.type !== DisChordTokenType.ACCION) return;

                    const spec = DiscordActions.of((current as ActionNode).action);
                    if (spec.writes) open.forEach(id => functions.get(id)!.writes = DiscordActions.families[spec.family].loopPattern);
                }
            },
            current => {
                if (NodePredicates.isScopeOwner(current)) inHandler--;
                if (inHandler === 0 && isLooseFunction(current)) open.pop();
                if (current.type === TokenType.BUCLE) loops--;
            }
        );

        this.rejectWritesInLoops(functions, loopCalls);

        // imports are resolved on disk, so they are only looked at when the answer depends on them
        const provides = handlers.length > 0 && (loose || nodes.some(node => node.type === TokenType.Importar && !SharedModuleImporter.isSynthetic(node)
            && !new ImportedModule(this.context, (node as ImportNode<DisChordNodeType>).path).isForeign()));
        if (provides) handlers.forEach(handler => (handler as { providesContext?: boolean }).providesContext = true);

        const names = [ ...(loose ? [ 'contextFor' ] : []), ...(provides ? [ 'runWithContext' ] : []) ];
        if (names.length) this.sharedModules.insert(nodes, looseContextModule, names);
    }

    /** The call of `name` that starts a chain of calls back to it, if there is one. */
    private recursiveCall (functions: Map<string, LooseFunction>, name: string): CallNode<DisChordNodeType, DisChordNode> | undefined {
        const reaches = (from: string, seen: Set<string>): boolean => {
            if (from === name) return true;
            if (seen.has(from)) return false;

            seen.add(from);
            return [ ...functions.get(from)?.calls.keys() ?? [] ].some(next => reaches(next, seen));
        };

        return [ ...functions.get(name)!.calls ].find(([ next ]) => reaches(next, new Set()))?.[1];
    }

    private rejectWritesInLoops (functions: Map<string, LooseFunction>, loopCalls: CallNode<DisChordNodeType, DisChordNode>[]): void {
        // a function that calls one that writes writes too
        for (let changed = true; changed;) {
            changed = false;

            functions.forEach(fn => {
                if (fn.writes) return;

                fn.writes = [ ...fn.calls.keys() ].map(name => functions.get(name)?.writes).find(pattern => pattern !== undefined);
                if (fn.writes) changed = true;
            });
        }

        functions.forEach((fn, name) => {
            const call = fn.writes ? this.recursiveCall(functions, name) : undefined;
            if (call) this.fail(`'${name}' cambia el servidor y no puede llamarse a sí misma, ni a través de otra función: ${fn.writes}`, call.location);
        });

        for (const call of loopCalls) {
            if (!isIdentificatorNode(call.object)) continue;

            const pattern = functions.get(call.object.value)?.writes;
            if (pattern) this.fail(`'${call.object.value}' cambia el servidor y no puede llamarse dentro de un bucle: ${pattern}`, call.location);
        }
    }
}
