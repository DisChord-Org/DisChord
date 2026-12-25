import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { SharedModuleImporter } from "../../../chord/Analyzer/utils/SharedModuleImporter";
import { SharedModule } from "../../../chord/model/SharedModule";
import { ActionFamily, ActionNode, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType } from "../../types";
import { channelsModule, invitationsModule, moderationModule } from "../../corelib";
import { DiscordActions } from "../../tables/actions";

/**
 * Detects, over the complete AST, which actions the file performs and inserts, for each family, a
 * real, synthetic `ImportNode` for those helpers of its shared module (`channels`, `moderation`) at
 * the front of `nodes` — the same lowering step `RequiresMessageHelperRule` does for `createMessage` —
 * so `ActionVisitor` never has to decide whether to import them.
 */
export class RequiresActionHelpersRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    /**
     * The shared module that holds the helpers of each family. The imports are inserted in this
     * order, each in front of the previous one.
     * @static
     */
    public static readonly modules: Readonly<Record<ActionFamily, SharedModule>> = {
        [ActionFamily.Canal]: channelsModule,
        [ActionFamily.Moderacion]: moderationModule,
        [ActionFamily.Invitacion]: invitationsModule
    };

    private readonly sharedModules = new SharedModuleImporter(this.context);

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        const used = new Map<ActionFamily, Set<string>>();

        this.walk(nodes, current => {
            if (current.type !== DisChordTokenType.ACCION) return;

            const spec = DiscordActions.of((current as ActionNode).action);

            if (!used.has(spec.family)) used.set(spec.family, new Set());
            used.get(spec.family)!.add(spec.helper);
        });

        (Object.keys(RequiresActionHelpersRule.modules) as ActionFamily[]).forEach(family => {
            const helpers = used.get(family);

            if (helpers) this.sharedModules.insert(nodes, RequiresActionHelpersRule.modules[family], [ ...helpers ]);
        });
    }
}
