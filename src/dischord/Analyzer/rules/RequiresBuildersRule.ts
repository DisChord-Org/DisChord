import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { SharedModuleImporter } from "../../../chord/Analyzer/utils/SharedModuleImporter";
import { DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType, MessageNode } from "../../types";
import { GeneratedNames } from "../../Generator/names/GeneratedNames";
import { NodePredicates } from "../utils/NodePredicates";

/** Some Seyfert builders and what in a file needs them. */
interface Builders {
    readonly names: readonly string[];
    readonly usedBy: (node: DisChordASTNode) => boolean;
    /** A command, an event and a component already import them with their own class. */
    readonly importedByHandlers?: boolean;
}

/**
 * Imports the Seyfert builders into the file that uses them, and only there: the ones of a form, a container and a
 * selection menu, and `Embed`, `ActionRow` and `Button` in a file with no handler (a library of functions or of
 * declarations).
 */
export class RequiresBuildersRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    private static readonly MessageDeclarations: readonly string[] = [ DisChordTokenType.CREAR_BOTON, DisChordTokenType.CREAR_EMBED, DisChordTokenType.CREAR_CONTENEDOR ];
    private static readonly MessageProperties: readonly string[] = [ 'boton', 'menu', 'embed', 'contenedor' ];

    private static readonly writes = (node: DisChordASTNode, keys: readonly string[]): boolean =>
        node.type === DisChordTokenType.CREAR_MENSAJE && keys.some(key => !!(node as MessageNode).object.blocks[key]);

    /** Each import goes in front of the previous one. */
    private static readonly Table: readonly Builders[] = [
        { names: GeneratedNames.ModalImports, usedBy: node => node.type === DisChordTokenType.CREAR_MODAL },
        { names: GeneratedNames.ContainerImports, usedBy: node => node.type === DisChordTokenType.CREAR_CONTENEDOR || RequiresBuildersRule.writes(node, [ 'contenedor' ]) },
        { names: GeneratedNames.MenuImports, usedBy: node => node.type === DisChordTokenType.CREAR_MENU },
        {
            names: GeneratedNames.MessageImports,
            usedBy: node => RequiresBuildersRule.MessageDeclarations.includes(node.type as string) || RequiresBuildersRule.writes(node, RequiresBuildersRule.MessageProperties),
            importedByHandlers: true
        }
    ];

    private readonly sharedModules = new SharedModuleImporter(this.context);

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        const used = new Set<Builders>();
        let hasHandler = false;

        this.walk(nodes, current => {
            if (NodePredicates.isScopeOwner(current)) hasHandler = true;
            RequiresBuildersRule.Table.forEach(builders => {
                if (builders.usedBy(current)) used.add(builders);
            });
        });

        RequiresBuildersRule.Table
            .filter(builders => used.has(builders) && !(builders.importedByHandlers && hasHandler))
            .forEach(builders => this.sharedModules.insertPackage(nodes, GeneratedNames.SeyfertModule, builders.names));
    }
}
