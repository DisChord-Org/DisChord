import { BaseNode, ImportNode, TokenType, TokenTypeUnion } from "../../../model/types";
import { SubGenerator } from "../../SubGenerator";
import { ImportSpecifier } from "../../../../utils/ImportSpecifier";
import { ImportedModule } from "../../../ImportedModule";

/**
 * Atomic SubGenerator compiling modular file dependencies and framework internal libraries definitions.
 * @class ImportVisitor
 * @extends {SubGenerator<T, N>}
 * @template {string} T - Extensible token type string vector.
 * @template {BaseNode<T>} N - Extensible abstract syntax tree node layout.
 */
export class ImportVisitor<T extends string, N extends BaseNode<T>> extends SubGenerator<T, N> {
    /**
     * The node type string that triggers the activation of this specific sub-generator.
     * @public
     * @static
     */
    public static triggerToken: TokenTypeUnion<TokenType> | undefined = TokenType.Importar;

    /**
     * Normalizes and transpiles static file imports into standard JS module dependencies.
     * @param {ImportNode<T>} node - The import syntax tree node.
     * @returns {string} The fully compiled inline ESM import statement or IIFE block wrapper string.
     * @public
     */
    public visit(node: ImportNode<T>): string {
        // a module of Node or an installed package is not a file of the project: Node resolves it as written
        if (node.verbatim || ImportSpecifier.isNode(node.path) || new ImportedModule(this.parent.context, node.path).isPackage()) return this.renderImportStatement(node, node.path);

        let path = node.path.replace(/\.chord$/, '');

        // an installed library lives at `<project root>/lib/<name>`, outside `dist/`: the specifier is
        // relative to where this file is written, so it climbs as many levels as the file is deep
        const entry = new ImportedModule(this.parent.context, path).libraryEntry();

        if (entry !== undefined) {
            return this.renderImportStatement(node, ImportSpecifier.relative(this.parent.context.outputDir, entry));
        }

        if (!path.startsWith('./') && !path.startsWith('../') && !path.startsWith('/')) {
            path = `./${path}`;
        }

        if (!path.endsWith('.js')) {
            path += '.js';
        }

        return this.renderImportStatement(node, path);
    }

    /**
     * Renders the final `import ...` statement text for an already-resolved module specifier.
     * @param {Pick<ImportNode<T>, 'identificators' | 'isDestructured' | 'originals'>} node - The import's identifiers and form.
     * @param {string} specifier - The already-resolved module specifier (e.g. `"./lib/foo.mjs"`).
     * @returns {string} The fully compiled inline ESM import statement.
     * @private
     */
    private renderImportStatement (node: Pick<ImportNode<T>, 'identificators' | 'isDestructured' | 'originals'>, specifier: string): string {
        // if the import has no identifiers, it's a side-effect-only import.
        if (node.identificators.length === 0) {
            return `import "${specifier}"`;
        }

        if (node.isDestructured) {
            const ids = node.identificators
                .map(name => {
                    const exported = ImportSpecifier.exportedName(node.originals, name);
                    return exported === name ? name : `${exported} as ${name}`;
                })
                .join(', ');
            return `import { ${ids} } from "${specifier}"`;
        }

        return `import * as _${node.identificators[0]} from "${specifier}";\nconst ${node.identificators[0]} = _${node.identificators[0]}.default || _${node.identificators[0]};`;
    }
}
