import path from "path";
import { PosixPath } from "./PosixPath";

/**
 * Computes the relative specifier (always starting with `./` or `../`, with `/` separators) with
 * which one file imports another. Pure path arithmetic, so the analyzer (which inserts imports of the
 * shared modules) and the generator (which re-relativizes the imports of a file it writes elsewhere)
 * can both use it.
 * @class ImportSpecifier
 */
export class ImportSpecifier {
    /**
     * The name a module exports what a file calls `local` with: another one only for a name imported with `como`.
     * Asked of its own entries, since `toString` or `constructor` are names a module may export too.
     */
    static exportedName (originals: Readonly<Record<string, string>> | undefined, local: string): string {
        return originals && Object.prototype.hasOwnProperty.call(originals, local) ? originals[local] : local;
    }

    /**
     * What an `importar` path starts with to name an installed library (`lib:ent`) instead of a file.
     */
    public static readonly LIB_PREFIX = 'lib:';

    /**
     * What an `importar` path starts with to name a module Node ships with (`node:fs`).
     */
    public static readonly NODE_PREFIX = 'node:';

    /**
     * @param {string} specifier - The path of an `importar`, as written.
     * @returns {boolean} Whether it names an installed library.
     */
    public static isLibrary (specifier: string): boolean {
        return specifier.startsWith(ImportSpecifier.LIB_PREFIX);
    }

    /**
     * @param {string} specifier - The path of an `importar`, as written.
     * @returns {boolean} Whether it names a module of Node, which is imported as written.
     */
    public static isNode (specifier: string): boolean {
        return specifier.startsWith(ImportSpecifier.NODE_PREFIX);
    }

    /**
     * @param {string} specifier - The path of an `importar`, as written.
     * @returns {string | undefined} The package a bare specifier asks for (`paquete`, `@ambito/paquete`,
     * without what follows it), or `undefined` if it is written as a file or has a prefix.
     */
    public static packageName (specifier: string): string | undefined {
        if (/^[./]|:|\.chord$/.test(specifier)) return undefined;

        const parts = specifier.split('/');

        return parts.slice(0, specifier.startsWith('@') ? 2 : 1).join('/');
    }

    /**
     * @param {string} fromDirectory - Absolute path of the directory the import is written from.
     * @param {string} absoluteTarget - Absolute path of the imported file.
     * @returns {string} The specifier of `absoluteTarget` from `fromDirectory`, with `/` separators and a leading `./` when it doesn't climb.
     */
    public static relative (fromDirectory: string, absoluteTarget: string): string {
        const specifier = PosixPath.of(path.relative(fromDirectory, absoluteTarget));

        return specifier.startsWith('.') ? specifier : `./${specifier}`;
    }
}
