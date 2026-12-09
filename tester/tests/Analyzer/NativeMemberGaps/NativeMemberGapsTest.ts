import { Test } from "../../../Test";
import { DisChordCompilationContext } from "../../../../src/cli/DisChordCompilationContext";
import { FileSystem } from "../../../../src/utils/FileSystem";
import { CoreLibUtils } from "../../../../src/chord/corelib/CoreLibUtils";

/**
 * @class NativeMemberGapsTest
 * @description Pins, for each closed class of the core library (see `CoreLibClass.native`), the members of its JavaScript
 * class that have no name in the language: written with their JavaScript name they are an error that says to use `js(...)`.
 * The members are the own ones of the prototype (`constructor` aside; the ones inherited from `Object.prototype` are not
 * listed), and a member has no name when `spanishNamesFor` gives none. Leaving one without a name is a decision, so it has to
 * be visible here: the test fails when a closed class is added or removed, when a member gains a name in the language
 * (unpin it), when a member without one is not pinned (give it a name or pin it) and when a pinned member does not exist.
 *
 * The members of a prototype depend on the Node running the tests, so the pins are split: `Gaps` holds the members every
 * supported Node (18 and up) has, and `NewerGaps` the ones only Node 22 has (absent on 18). A member of `NewerGaps` is
 * accepted as a gap on any Node, but its existence is only required from Node 22 on, so the same lists pass on 18 and on
 * 22. A method a later Node adds fails the test the first time it runs on that Node, which is the moment to decide on it.
 */
export class NativeMemberGapsTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Native Member Gaps - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to leave without a name in the language only the pinned JavaScript members of each closed class";

    /** The members without a name in the language that every supported Node has, by class. */
    private static readonly Gaps: Readonly<Record<string, readonly string[]>> = {
        Texto: [ 'anchor', 'big', 'blink', 'bold', 'fontcolor', 'fontsize', 'fixed', 'italics', 'link', 'small', 'strike', 'sub', 'substr', 'sup', 'toString', 'trimLeft', 'trimRight', 'valueOf' ],
        Lista: [ 'toLocaleString', 'toString' ],
        Numero: [ 'valueOf' ],
        Mapa: [],
        Conjunto: [],
        Promesa: [],
        Expresion: [ 'dotAll', 'flags', 'global', 'hasIndices', 'ignoreCase', 'multiline', 'source', 'sticky', 'unicode', 'compile', 'toString' ],
        Fecha: [
            'toDateString', 'toTimeString', 'toUTCString', 'toGMTString', 'getUTCDate', 'setUTCDate', 'getUTCDay', 'getUTCFullYear', 'setUTCFullYear',
            'getUTCHours', 'setUTCHours', 'getUTCMilliseconds', 'setUTCMilliseconds', 'getUTCMinutes', 'setUTCMinutes', 'getUTCMonth', 'setUTCMonth',
            'getUTCSeconds', 'setUTCSeconds', 'valueOf', 'getYear', 'setYear', 'toJSON'
        ]
    };

    /** The members without a name in the language that Node 22 has and Node 18 does not, by class. */
    private static readonly NewerGaps: Readonly<Record<string, readonly string[]>> = {
        Texto: [ 'isWellFormed', 'toWellFormed' ],
        Lista: [ 'toSpliced', 'with' ],
        Conjunto: [ 'union', 'intersection', 'difference', 'symmetricDifference', 'isSubsetOf', 'isSupersetOf', 'isDisjointFrom' ],
        Expresion: [ 'unicodeSets' ]
    };

    /** The first Node whose prototypes have every member of `NewerGaps`. */
    private static readonly NewerNode = 22;

    /**
     * Not a comparison with a snapshot: it reads the table of the core library and the prototypes of the running Node.
     * @override
     */
    protected override async run (): Promise<void> {
        const coreLib = DisChordCompilationContext.create(FileSystem.configure(this.fixturePath)).coreLib;
        const closed = Object.keys(coreLib.corelib.classes).filter(name => coreLib.isClosed(name));
        const pinned = Object.keys(NativeMemberGapsTest.Gaps);
        const newer = Number(process.versions.node.split('.')[0]) >= NativeMemberGapsTest.NewerNode;
        const problems: string[] = [];

        if ([ ...closed ].sort().join() !== [ ...pinned ].sort().join()) {
            problems.push(`The closed classes are not the pinned ones.\nExpected: ${pinned.join(', ')}\nActual:   ${closed.join(', ')}`);
        }

        closed.forEach(className => {
            const members = this.nativeMembers(coreLib, className);
            const gaps = NativeMemberGapsTest.Gaps[className] ?? [];
            const newerGaps = NativeMemberGapsTest.NewerGaps[className] ?? [];
            const expectedToExist = newer ? [ ...gaps, ...newerGaps ] : gaps;

            const unpinned = members.filter(member => coreLib.spanishNamesFor(className, member).length === 0 && !gaps.includes(member) && !newerGaps.includes(member));
            const named = [ ...gaps, ...newerGaps ].filter(member => coreLib.spanishNamesFor(className, member).length > 0);
            const missing = expectedToExist.filter(member => !members.includes(member));

            if (unpinned.length > 0) problems.push(`${className}: without a name in the language and not pinned: ${unpinned.join(', ')}`);
            if (named.length > 0) problems.push(`${className}: pinned but with a name in the language now: ${named.join(', ')}`);
            if (missing.length > 0) problems.push(`${className}: pinned but not a member of its JavaScript class: ${missing.join(', ')}`);
        });

        if (problems.length > 0) throw new Error(problems.join('\n'));
    }

    /**
     * @private
     * @returns {string[]} The own members of the prototype of the JavaScript class behind `className`, `constructor` aside.
     */
    private nativeMembers (coreLib: CoreLibUtils<string>, className: string): string[] {
        const native = coreLib.corelib.classes[className].native!;
        const prototype = (globalThis as unknown as Record<string, { prototype: object }>)[native].prototype;

        return Object.getOwnPropertyNames(prototype).filter(member => member !== 'constructor');
    }
}
