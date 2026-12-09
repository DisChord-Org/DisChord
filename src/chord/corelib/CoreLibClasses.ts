import { AnyDataType, ClassDataType, DataType, PrimitiveDataType, UnionDataType } from "../model/DataType";
import { PrimitiveType } from "../model/types";
import { CoreLib, CoreLibClass, CoreLibMember, ResolvedMember } from "./corelib.types";

/**
 * Lookups by name over a `CoreLib`: its classes, the receiver and constructor of each, and the
 * members of a class. Only own keys match: a name like `constructor` or `toString` coming from source
 * code must not resolve to something inherited from `Object.prototype`. {@link CoreLibUtils} adds on
 * top of it the lookups that start from an AST node.
 * @template {string} C - Class names present in the table.
 */
export class CoreLibClasses<C extends string = string> {
    constructor(public readonly corelib: CoreLib<C>) {}

    /**
     * Looks a member up in a class to know its type: every member counts, also the ones a runtime
     * module provides (`usuario.nombre` is a `texto` although it is never rewritten). Methods first and then properties.
     * @param {C} className - Core library class.
     * @param {string} propName - Member name as written in source code.
     * @returns {ResolvedMember | undefined} The member, or `undefined` if the class has no such member.
     */
    findMember(className: C, propName: string): ResolvedMember | undefined {
        return this.lookupMember(className, propName, false);
    }

    /**
     * Looks a member up in a class to translate it: the members a runtime module provides are skipped,
     * since the compiler leaves them as written. Methods first and then properties.
     * @param {C} className - Core library class.
     * @param {string} propName - Member name as written in source code.
     * @returns {ResolvedMember | undefined} The member, or `undefined` if the class has no such member.
     */
    findRewritable(className: C, propName: string): ResolvedMember | undefined {
        return this.lookupMember(className, propName, true);
    }

    /**
     * The instance members a value of a type has under a name, to know what a call on it does: the one
     * of its class, or one per class of a union. `indefinido` in a union is left out (`Mensaje|indefinido`
     * is looked up as `Mensaje`).
     * @param {DataType} type - The type of the receiver.
     * @param {string} propName - Member name as written in source code.
     * @returns {ResolvedMember[]} The members, empty if the type is `cualquiera` or any of its members lacks one.
     */
    findInstanceMembers(type: DataType, propName: string): ResolvedMember[] {
        const types = type instanceof UnionDataType
            ? type.members.filter(member => !PrimitiveDataType.Indefinido.isAssignableFrom(member))
            : [ type ];

        const found = types.map(member => {
            const className = member instanceof AnyDataType ? undefined : this.classOf(member);
            return className === undefined ? undefined : this.findMember(className, propName);
        });

        return found.every((entry): entry is ResolvedMember => entry !== undefined && !entry.member.static) ? found : [];
    }

    /**
     * The shared core of {@link findMember} and {@link findRewritable}.
     * @param {boolean} rewritableOnly - Skip the members a runtime module provides: the lookup is made to translate the access, not to know the type.
     * @private
     */
    private lookupMember(className: C, propName: string, rewritableOnly: boolean): ResolvedMember | undefined {
        const classEntry: CoreLibClass = this.corelib.classes[className];
        const qualifiedName = `${className}.${propName}`;

        if (this.hasOwn(classEntry.methods, propName) && !(rewritableOnly && classEntry.methods[propName].runtime)) {
            return {
                qualifiedName,
                member: classEntry.methods[propName],
                isProperty: false
            };
        }

        if (classEntry.properties && this.hasOwn(classEntry.properties, propName) && !(rewritableOnly && classEntry.properties[propName].runtime)) {
            return {
                qualifiedName,
                member: classEntry.properties[propName],
                isProperty: true
            };
        }

        return undefined;
    }

    /**
     * @param {string} name - A class name as written in source code.
     * @returns {string | undefined} The JavaScript constructor of the core library class of that name (`Mapa` → `Map`), or `undefined` if there is none or it can't be instantiated.
     */
    resolveConstructorOf(name: string): string | undefined {
        return this.hasOwn(this.corelib.classes, name) ? this.corelib.classes[name as C].constructs : undefined;
    }

    /**
     * @param {string} name - Class name as written in source code.
     * @returns {ClassDataType | undefined} The type of an instance of that class, or `undefined` if it isn't a core library class whose instances are typed by their class (`Texto` has a primitive instead).
     */
    resolveClassType(name: string): ClassDataType | undefined {
        if (!this.hasOwn(this.corelib.classes, name)) return undefined;

        const receiver = this.corelib.classes[name as C].receiver;
        return receiver instanceof ClassDataType ? receiver : undefined;
    }

    /**
     * @param {string} name - A name as written in source code.
     * @returns {boolean} Whether it is the name of a class of the table.
     */
    isClassName(name: string): boolean {
        return this.hasOwn(this.corelib.classes, name);
    }

    /**
     * @param {string} name - A name as written in source code.
     * @returns {boolean} Whether it is the name of a class the compiler puts in scope itself (`cliente`, `canal`), which a program can't declare, except as a parameter.
     */
    isInjectedName(name: string): boolean {
        return this.isClassName(name) && this.corelib.classes[name as C].injected === true;
    }

    /**
     * @param {string} name - Class name as written in a `tipo` annotation.
     * @returns {DataType | undefined} What a value of that class is typed as (`Lista` is `cualquiera[]`), or `undefined` if it isn't a core library class with a receiver.
     */
    resolveClassReceiver(name: string): DataType | undefined {
        return this.hasOwn(this.corelib.classes, name) ? this.corelib.classes[name as C].receiver : undefined;
    }

    /**
     * The names that can be written after `tipo` (or `->`) without declaring anything: the primitives,
     * `cualquiera`, and the core library classes that are a type of their own (`Mapa`, `Lista`...). A
     * class that is just another spelling of a primitive (`Texto`, `Numero`, `BDO`) and one with only
     * static members (`Mates`, `JSON`, `consola`) are not in it. Derived from the real tables, so a
     * message listing them can't drift from what is accepted.
     * @returns {string} The names, separated by commas.
     */
    annotableTypeNames(): string {
        return [ ...Object.values(PrimitiveType), AnyDataType.Any.format(), ...this.annotableClassNames() ].join(', ');
    }

    /**
     * The classes a `tipo` annotation can name: those whose values have a type of their own, so
     * not `consola` (nothing is an instance of it) nor `Texto` (its values are the primitive `texto`).
     * @returns {C[]} Class names, in declaration order.
     */
    annotableClassNames(): C[] {
        return this.classNames().filter(name => {
            const receiver = this.resolveClassReceiver(name);
            return receiver !== undefined && !(receiver instanceof PrimitiveDataType);
        });
    }

    /**
     * A union belongs to a class only if that class's receiver accepts every member
     * (`texto[]|numero[]` is a `Lista`); a mixed one (`texto|Mapa`) belongs to none, so member lookups on it resolve by name.
     * @param {DataType} type - The type of a value.
     * @returns {C | undefined} The class whose `receiver` accepts it, or `undefined` if it belongs to none.
     */
    classOf(type: DataType): C | undefined {
        return this.classNames().find(key => this.corelib.classes[key].receiver?.isAssignableFrom(type));
    }

    /**
     * @param {C} className - Core library class.
     * @returns {boolean} Whether a value of that class has no other members than the ones known for it (see `CoreLibClass.native`).
     */
    isClosed(className: C): boolean {
        return this.corelib.classes[className].native !== undefined;
    }

    /**
     * @param {C} className - Core library class.
     * @returns {object | undefined} The prototype of the JavaScript class behind the instances of `className` (`String.prototype`
     * for a `Texto`), or `undefined` if the class is open or the running JavaScript has no such class.
     */
    nativePrototype(className: C): object | undefined {
        const native = this.corelib.classes[className].native;
        const prototype: unknown = native === undefined ? undefined : (globalThis as unknown as Record<string, { prototype?: unknown } | undefined>)[native]?.prototype;

        return prototype === undefined || prototype === null ? undefined : Object(prototype);
    }

    /**
     * Only data for a diagnostic: a name it gives true for is never accepted for that, it only lets an error say the name is JavaScript's.
     * @param {C} className - Core library class.
     * @param {string} name - A member name as written in source code.
     * @returns {boolean} Whether the JavaScript class behind the instances of `className` has that member (`toUpperCase` for a `Texto`).
     */
    isNativeName(className: C, name: string): boolean {
        const prototype = this.nativePrototype(className);

        return prototype !== undefined && Reflect.has(prototype, name);
    }

    /**
     * The names a JavaScript member is written with in the language, read from the table itself: the
     * instance members of the class, methods and properties, that are emitted as that very member
     * (`splice` gives `insertar` and `eliminar`, `length` gives `longitud`). A static member and one a
     * runtime module provides are not translations of a member.
     * @param {C} className - Core library class.
     * @param {string} jsName - A member name of the JavaScript class behind it, as written in source code.
     * @returns {string[]} The names in the language, in declaration order; empty if it has none.
     */
    spanishNamesFor(className: C, jsName: string): string[] {
        return this.instanceMembers(className)
            .filter(([, member]) => !member.runtime && member.transpile === jsName)
            .map(([name]) => name);
    }

    /**
     * @param {C} className - Core library class.
     * @returns {string[]} The names of the members a value of that class has: its methods and then its properties, without the static ones.
     */
    instanceMemberNames(className: C): string[] {
        return this.instanceMembers(className).map(([name]) => name);
    }

    /**
     * @param {C} className - Core library class.
     * @returns {[string, CoreLibMember][]} The members a value of that class has, with their names: its methods and then its properties, without the static ones.
     * @private
     */
    private instanceMembers(className: C): [ string, CoreLibMember ][] {
        const entry: CoreLibClass = this.corelib.classes[className];

        return Object.entries({ ...entry.methods, ...entry.properties }).filter(([, member]) => !member.static);
    }

    /** The names of the classes, kept with the table they were read from. */
    private cachedNames?: { classes: object; names: C[] };

    /**
     * The table is data merged once when its module loads, so the names are read the first time they
     * are asked for (never in the constructor) and kept; if `corelib.classes` is ever replaced by
     * another object, they are read again.
     * @returns {C[]} The names of the classes of the table, in declaration order. Not to be changed.
     * @protected
     */
    protected classNames(): C[] {
        const classes = this.corelib.classes;

        if (this.cachedNames?.classes !== classes) this.cachedNames = { classes, names: Object.keys(classes) as C[] };

        return this.cachedNames.names;
    }

    /**
     * @param {object} target - Object to inspect.
     * @param {string} key - Key to look for.
     * @returns {boolean} `true` if `key` is an own key of `target`, ignoring anything inherited.
     */
    protected hasOwn(target: object, key: string): boolean {
        return Object.prototype.hasOwnProperty.call(target, key);
    }
}
