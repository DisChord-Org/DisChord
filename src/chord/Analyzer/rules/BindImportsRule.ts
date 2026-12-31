import { AnalysisRule } from "../AnalysisRule";
import { isImportNode } from "../../ast.guards";
import { ASTNode, BaseNode, SymbolKind } from "../../model/types";
import { ImportedModule } from "../../ImportedModule";
import { ImportSpecifier } from "../../../utils/ImportSpecifier";

/**
 * Pass 1 of the Analyzer's binding model ("Imports"): walks the complete AST and registers every
 * imported identifier into the `SymbolTable` as `SymbolKind.Declaration` (its real kind is opaque
 * at this stage).
 * Runs before the "Variables" pass so imported names are already known when declarations bind.
 *
 * From a module whose Chord source is at hand it keeps what a call needs to know: which functions are
 * `@asincrono`, so a call to one is awaited like a call to a function of this file, and their parameters,
 * for a call that names them. From plain JavaScript it only keeps that it is so.
 */
export class BindImportsRule<T extends string, N extends BaseNode<T>> extends AnalysisRule<T, N> {
    /**
     * @override
     */
    check (nodes: ASTNode<T, N>[]): void {
        this.walk(nodes, current => {
            if (!isImportNode(current)) return;

            const module = new ImportedModule(this.context, current.path);
            const declarations = module.declarations();
            const isForeign = module.isForeign();

            current.identificators.forEach(name => {
                // with braces a name is one declaration of the module; without them it is the whole module
                const declaration = current.isDestructured ? declarations.get(ImportSpecifier.exportedName(current.originals, name)) : undefined;

                this.context.symbolTable.register(name, {
                    name,
                    kind: SymbolKind.Declaration,
                    metadata: {
                        isAsync: declaration?.isAsync ?? false,
                        importedParams: declaration?.params,
                        importedMembers: current.isDestructured ? declaration?.members : declarations,
                        isForeign
                    }
                }, current.location);
            });
        });
    }
}
