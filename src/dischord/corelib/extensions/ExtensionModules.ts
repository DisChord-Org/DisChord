import { SharedModule } from "../../../chord/model/SharedModule";
import { CoreLibMember } from "../../../chord/corelib/corelib.types";
import { corelib, DisChordClassesEnum } from "../corelib.data";

/** How a shared extensions module patches one Seyfert class: the class and the expression its getter hands to the accessor. */
export interface ExtensionTarget {
    /** A class imported from `seyfert`, whose `prototype` gets the getters. */
    readonly className: string;
    /** What the getter passes to the accessor: `this`, or `this.user` for a member that wraps a user. */
    readonly receiver: string;
}

/** Everything that differs between the shared modules that patch Seyfert's classes with Spanish getters. */
export interface ExtensionModuleSpec {
    /** Path of the module, relative to the project's `dist` directory. */
    readonly path: string;
    /** The classes patched; all of them are imported from `seyfert`. */
    readonly targets: readonly ExtensionTarget[];
    /** Other classes imported from `seyfert` for the module's own accessors (`User` in `messageExtensions`). */
    readonly extraImports?: readonly string[];
    /** The name of the `Map` of accessors the module builds. */
    readonly mapName: string;
    /** The parameter of each accessor. */
    readonly receiver: string;
    /** Spanish property name -> the member it reads. */
    readonly names: Readonly<Record<string, string>>;
    /**
     * Spanish method name -> its member of the core library: `transpile` is the call it makes on the
     * object, written over the names of its `params`. Installed on every target, as they are (`this`).
     */
    readonly methods?: Readonly<Record<string, CoreLibMember>>;
    /** Statements placed before the map of accessors, already indented. */
    readonly before?: string;
    /** Statements placed after the map of accessors, already indented. */
    readonly after?: string;
}

/**
 * Builds the shared modules that patch the prototypes of Seyfert's classes with Spanish getters and
 * methods, and the tables of member names they are built from.
 */
export class ExtensionModules {
    /**
     * The runtime properties of a core library class and the real Seyfert member each one reads.
     * Properties without `runtime` are left out: they are already called that in Seyfert (`embeds`)
     * or translated by another module, and a getter of the same name would hide or break them.
     * @param {DisChordClassesEnum} className - A class of the core library.
     * @returns {Readonly<Record<string, string>>} Spanish property name -> what it transpiles to.
     */
    public static propertyNamesOf (className: DisChordClassesEnum): Readonly<Record<string, string>> {
        return Object.fromEntries(
            Object.entries(corelib.classes[className].properties ?? {})
                .filter(([, member]) => member.runtime)
                .map(([spanish, member]) => [spanish, member.transpile])
        );
    }

    /**
     * The Spanish methods of a core library class and the call on the real Seyfert object each one makes.
     * @param {DisChordClassesEnum} className - A class of the core library.
     * @returns {Readonly<Record<string, string>>} Spanish method name -> what it transpiles to.
     */
    public static methodNamesOf (className: DisChordClassesEnum): Readonly<Record<string, string>> {
        return Object.fromEntries(
            Object.entries(corelib.classes[className].methods).map(([spanish, member]) => [spanish, member.transpile])
        );
    }

    /**
     * The entries of the `Map` of accessors a shared extensions module builds.
     * @param {Readonly<Record<string, string>>} names - Spanish property name -> the member it reads.
     * @param {string} receiver - The parameter of each accessor.
     * @returns {string} One `['spanish', (receiver) => receiver.member]` line per name, joined with commas.
     */
    public static accessorEntries (names: Readonly<Record<string, string>>, receiver: string): string {
        return Object.entries(names).map(([spanish, real]) => `        ['${spanish}', (${receiver}) => ${receiver}.${real}]`).join(',\n');
    }

    /**
     * The statements that install the methods of a module on each of its targets.
     * @param {ExtensionModuleSpec} spec - The module.
     * @returns {string} The statements, or an empty text if the module has no methods.
     * @private
     */
    private static methodInstallation (spec: ExtensionModuleSpec): string {
        if (!spec.methods) return '';

        const entries = Object.entries(spec.methods).map(([spanish, member]) => {
            const params = (member.params ?? []).map(param => param.name).join(', ');
            return `        ['${spanish}', function (${params}) { return this.${member.transpile}; }]`;
        }).join(',\n');
        const definitions = spec.targets
            .map(target => `        Object.defineProperty(${target.className}.prototype, name, { value: method, configurable: true, writable: true });`)
            .join('\n');

        return `
    const methods = new Map([
${entries}
    ]);

    for (const [name, method] of methods) {
${definitions}
    }
`;
    }

    /**
     * Builds a shared module that patches the prototypes of Seyfert's classes with one getter per Spanish
     * property: the accessors are written once, as a `Map`, and installed on every target.
     * @param {ExtensionModuleSpec} spec - What makes this module different from the others.
     * @returns {SharedModule} The module, its source being plain JavaScript.
     */
    public static create (spec: ExtensionModuleSpec): SharedModule {
        const imports = [ ...new Set([ ...spec.targets.map(target => target.className), ...(spec.extraImports ?? []) ]) ].join(', ');
        const before = spec.before ? `${spec.before}\n\n` : '';
        const after = spec.after ? `\n\n${spec.after}` : '';
        const definitions = spec.targets
            .map(target => `        Object.defineProperty(${target.className}.prototype, name, { get() { return resolve(${target.receiver}); }, configurable: true });`)
            .join('\n');

        return {
            path: spec.path,
            content: `
    import { ${imports} } from 'seyfert';

${before}    const ${spec.mapName} = new Map([
${ExtensionModules.accessorEntries(spec.names, spec.receiver)}
    ]);${after}

    for (const [name, resolve] of ${spec.mapName}) {
${definitions}
    }
${ExtensionModules.methodInstallation(spec)}`
        };
    }
}
