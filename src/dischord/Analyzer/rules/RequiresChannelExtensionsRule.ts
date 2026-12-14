import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { SharedModuleImporter } from "../../../chord/Analyzer/utils/SharedModuleImporter";
import { DisChordASTNode, DisChordNode, DisChordNodeType } from "../../types";
import { DiscordActions } from "../../tables/actions";
import { channelExtensionsModule } from "../../corelib";
import { NodePredicates } from "../utils/NodePredicates";

/**
 * Detects, over the complete AST, whether the file can receive a channel object whose Spanish
 * properties (`c.nombre`, `c.tipo`, ...) need the runtime getters of
 * `channelExtensionsModule.content`, and if so inserts a synthetic `ImportNode` for it — the same
 * lowering step `RequiresUserExtensionsRule` does for users.
 *
 * Two triggers, as there:
 * - Any action whose row gives back a channel or a list of them (`result`: `crear`, `editar`,
 *   `borrar`, `obtener canal`, `listar canales`), kept in a variable of any name.
 * - Any `tipo "canal"` declaration: a command option typed so can be bound to any variable name.
 *
 * The implicit `canal` identifier does not need it: its members are rewritten at compile time.
 */
export class RequiresChannelExtensionsRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    private readonly sharedModules = new SharedModuleImporter(this.context);

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        let needsExtensions = false;

        this.walk(nodes, current => {
            if (needsExtensions) return;

            if (DiscordActions.yieldsChannels(current)) {
                needsExtensions = true;
                return;
            }

            if (NodePredicates.declaresOptionType(current, 'canal')) needsExtensions = true;
        });

        if (!needsExtensions) return;

        this.sharedModules.insert(nodes, channelExtensionsModule);
    }
}
