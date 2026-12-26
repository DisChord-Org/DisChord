import fs from "node:fs";
import path from "node:path";
import { CompilationContext } from "./model/CompilationContext";
import { Decorator, Token, TokenType } from "./model/tokens";
import { Lexer } from "./Lexer/Lexer";
import { ChordError } from "../errors/ChordError";
import { File } from "../utils/File";
import { ImportSpecifier } from "../utils/ImportSpecifier";
import { ImportedParameters } from "./ImportedParameters";
import { ImportedParameter } from "./model/types";

/**
 * What the source of a module says about one of its functions or classes. `params` is `undefined` when they
 * could not be read; those of a class are its constructor's, and `members` are its `@fijar` methods.
 */
export interface ImportedDeclaration {
    isAsync: boolean;
    params: ImportedParameter[] | undefined;
    members?: Map<string, ImportedDeclaration>;
}

/**
 * The module an `importar` points at: where it is, and what its Chord source says that the importing file can
 * not know from the import itself. An imported name is opaque (`cualquiera`), so the compiler would not
 * `await` a call to one that is `@asincrono` in its own file. The source of an installed library
 * (`lib:X`) ships beside its compiled `index.js`, and a relative import has its `.chord` next to it.
 * A module without a source (plain JavaScript) tells nothing, and its functions stay as they were.
 * A module of Node (`node:X`) has no file of the project at all, and a package of `node_modules` is left as it is.
 *
 * It is also the one place that knows where an installed library lives, which the analyzer (does the
 * module exist) and the generator (which specifier to write) both need.
 */
export class ImportedModule {
    /**
     * @param context - The compilation context, for the project root, the importing file and the keywords.
     * @param specifier - The path of the import, as written after `desde`.
     */
    constructor (
        private readonly context: CompilationContext<string>,
        private readonly specifier: string
    ) {}

    /**
     * @returns {string | undefined} The absolute path of the entry point `chord pkg install` publishes
     * (`lib/X/src/index.js`) when the import names an installed library; `undefined` for a file.
     */
    public libraryEntry (): string | undefined {
        return this.libraryFile('index.js');
    }

    /**
     * @returns {string[]} Every absolute path that would satisfy the import, in lookup order: the entry of
     * the library, or a sibling `.chord` source and the literal file (a `.js` module named explicitly).
     */
    public targets (): string[] {
        if (ImportSpecifier.isNode(this.specifier)) return [];

        const entry = this.libraryEntry();

        if (entry !== undefined) return [ entry ];

        const base = path.resolve(this.context.codeProvider.currentFile.directory, this.specifier.replace(/\.chord$/, ''));

        return [ `${base}.chord`, base ];
    }

    /**
     * A bare specifier (`desde "paquete"`) names a package of the project, unless a file beside the
     * importing one has that name: the local file wins.
     *
     * @returns {boolean} Whether the import is of an installed package, which is imported as written.
     */
    public isPackage (): boolean {
        const name = ImportSpecifier.packageName(this.specifier);

        if (name === undefined || this.targets().some(target => File.tryOf(target))) return false;

        let directory = this.context.projectRoot.absolutePath;

        while (!fs.existsSync(path.join(directory, 'node_modules', name, 'package.json'))) {
            if (directory === path.dirname(directory)) return false;

            directory = path.dirname(directory);
        }

        return true;
    }

    /**
     * Whether the module is plain JavaScript the compiler knows nothing about: one of Node or an installed
     * package. A call into it is awaited where it can be, since it may return a promise.
     */
    public isForeign (): boolean {
        return ImportSpecifier.isNode(this.specifier) || this.isPackage();
    }

    /**
     * The functions and classes the module declares at its top level: whether the importing file has to
     * await a call to each one (`@asincrono`) and its parameters. Only the tokens of the source are read,
     * so a module that does not lex (its own compilation reports that) tells nothing.
     *
     * @returns {Map<string, ImportedDeclaration>} By name; empty when the module has no readable source.
     */
    public declarations (): Map<string, ImportedDeclaration> {
        const source = this.source();

        if (source === undefined) return new Map();

        try {
            return this.read(new Lexer(this.context, source.read()).tokenize());
        } catch (error) {
            if (!(error instanceof ChordError)) throw error;

            return new Map();
        }
    }

    private read (tokens: Token<string>[]): Map<string, ImportedDeclaration> {
        const declarations = new Map<string, ImportedDeclaration>();
        let depth = 0;
        let decorators: string[] = [];
        // the class whose body is being read, and its name
        let current: { name: string; declaration: ImportedDeclaration } | undefined;

        tokens.forEach((token, index) => {
            const next = tokens[index + 1];

            if (token.type === TokenType.L_BRACE) depth++;
            else if (token.type === TokenType.R_BRACE) {
                depth--;
                if (depth === 0) current = undefined;
            } else if (token.type === TokenType.Decorador) decorators.push(token.value);
            else if (token.type === TokenType.Clase && depth === 0 && next?.type === TokenType.IDENTIFICADOR) {
                const inherits = tokens[index + 2]?.type === TokenType.Extiende;

                // without a constructor of its own it takes the parent's, which is not looked for
                current = { name: next.value, declaration: { isAsync: false, params: inherits ? undefined : [], members: new Map() } };
                declarations.set(next.value, current.declaration);
                decorators = [];
            } else if (token.type === TokenType.Funcion && next) {
                const declaration = { isAsync: decorators.includes(Decorator.asincrono), params: ImportedParameters.read(tokens, index + 2) };

                if (depth === 0 && next.type === TokenType.IDENTIFICADOR) declarations.set(next.value, declaration);
                else if (depth === 1 && decorators.includes(Decorator.fijar)) current?.declaration.members?.set(next.value, declaration);

                decorators = [];
            } else if (depth === 1 && current && token.value === current.name && next?.type === TokenType.L_PAREN) {
                current.declaration.params = ImportedParameters.read(tokens, index + 1);
                decorators = [];
            } else if (token.type !== TokenType.Exportar) decorators = [];
        });

        return declarations;
    }

    /**
     * Where the Chord source of the module is: `lib/X/src/index.chord` of the project for a library,
     * the `.chord` beside the importing file otherwise.
     */
    private source (): File | undefined {
        if (ImportSpecifier.isNode(this.specifier)) return undefined;

        const library = this.libraryFile('index.chord');

        return File.tryOf(library ?? this.targets()[0]);
    }

    /** A file of the `src` folder of the installed library the import names, if it names one. */
    private libraryFile (name: string): string | undefined {
        if (!ImportSpecifier.isLibrary(this.specifier)) return undefined;

        return this.context.projectRoot.resolve('lib', this.specifier.slice(ImportSpecifier.LIB_PREFIX.length), 'src', name);
    }
}
