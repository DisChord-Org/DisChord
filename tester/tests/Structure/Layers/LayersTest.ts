import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { Test } from "../../../Test";

/**
 * @class LayersTest
 * @description Keeps the two layers of the compiler pointing one way: `src/chord` is the base language and may not
 * import the Discord dialect (`src/dischord`) nor the tool that drives a compilation (`src/cli`). Only `src/dischord`
 * knows about `src/chord`, and only `src/cli` knows about both. It is the invariant the whole design rests on — the
 * base language has to be usable without Discord — and until now it was checked by hand.
 */
export class LayersTest extends Test {
    /** The directories `src/chord` may not reach into, relative to the repository root. */
    private static readonly FORBIDDEN = [ join('src', 'dischord'), join('src', 'cli') ];

    /** The module specifiers of a file: static imports and re-exports (`from '...'`), side-effect imports (`import '...'`) and dynamic ones (`import('...')`). */
    private static readonly SPECIFIERS = /\b(?:from|import)\s*['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;

    /**
     * @type {string}
     */
    public readonly name: string = 'Layers - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to reject an import of the Discord dialect or the CLI into the base language (`src/chord`)';

    /**
     * Not a comparison with a snapshot: it reads the sources.
     * @override
     */
    protected override async run (): Promise<void> {
        const root = process.cwd();
        const problems: string[] = [];

        for (const file of LayersTest.sourceFiles(join(root, 'src', 'chord'))) {
            for (const specifier of LayersTest.specifiersOf(readFileSync(file, 'utf-8'))) {
                if (!specifier.startsWith('.')) continue;

                const target = resolve(dirname(file), specifier);
                const forbidden = LayersTest.FORBIDDEN.find(directory => target === join(root, directory) || target.startsWith(join(root, directory) + sep));

                if (forbidden) problems.push(`${relative(root, file).split(sep).join('/')} imports '${specifier}' (into ${forbidden.split(sep).join('/')})`);
            }
        }

        if (problems.length > 0) {
            throw new Error(`The base language may not know about the dialect nor the CLI:\n${problems.join('\n')}`);
        }
    }

    /**
     * @param {string} source - The source of a file.
     * @returns {string[]} Its module specifiers, as written.
     */
    private static specifiersOf (source: string): string[] {
        return [ ...source.matchAll(LayersTest.SPECIFIERS) ].map(match => match[1] ?? match[2]);
    }

    /**
     * @param {string} directory - A directory to walk.
     * @returns {string[]} Every `.ts` file under it that is not a declaration file.
     */
    private static sourceFiles (directory: string): string[] {
        return readdirSync(directory).flatMap(name => {
            const path = join(directory, name);

            if (statSync(path).isDirectory()) return LayersTest.sourceFiles(path);

            return name.endsWith('.ts') && !name.endsWith('.d.ts') ? [ path ] : [];
        });
    }
}
