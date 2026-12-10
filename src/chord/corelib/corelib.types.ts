import { DataType } from "../model/DataType";

/**
 * A parameter of a core library method, as the language sees it (not as the JavaScript it is
 * emitted as does: a member that is reordered or expanded when transpiled still lists the
 * parameters the user writes).
 */
export interface CoreLibParameter {
    /** Name that describes the parameter; it is documentation, arguments are passed by position. */
    readonly name: string;
    readonly type: DataType;
    /** Whether the argument may be left out. Omitted means `false`. */
    readonly optional?: boolean;
    /** Whether it collects every remaining argument. Omitted means `false`. */
    readonly rest?: boolean;
    /**
     * Whether the argument is an element of the receiver: on a list declared with a type it must fit the
     * element type of that list. `type` stays `cualquiera`, so any other list takes anything.
     * Omitted means `false`.
     */
    readonly receiverElement?: boolean;
}

/**
 * A single member (method or property) of a core library class, keyed by its name in the
 * source language inside `CoreLibClass`.
 */
export interface CoreLibMember {
    /** JavaScript identifier this member is emitted as; for a `runtime` member, the expression its module reads or calls on the object. */
    readonly transpile: string;
    /** Whether it is called on the class itself (like `consola.imprimir`) instead of an instance. Omitted means `false`. */
    readonly static?: boolean;
    /** Whether it is provided by a runtime module. */
    readonly runtime?: boolean;
    /** Whether it returns a promise the compiler awaits on its own, like a function marked `@asincrono`. Omitted means `false`. */
    readonly async?: boolean;
    /** Type of the value a call to this member produces, or of the member itself for a property. */
    readonly returns: DataType;
    /** Whether a call gives back a list of the receiver's own element type: when the receiver's type is a known list, that type is the result instead of `returns`. Omitted means `false`. */
    readonly returnsSameList?: boolean;
    /**
     * Parameters of a method, in order. An empty list means it takes none; omitted means they have
     * not been written down yet, which says nothing about its arity: the compiler never reads it.
     */
    readonly params?: readonly CoreLibParameter[];
    /**
     * Whether a call on a value of the class has its arguments checked against `params`, their number
     * included. Omitted means `false`: most instance methods accept what JavaScript accepts.
     */
    readonly checksArguments?: boolean;
    /** One sentence, in Spanish, of what the member does; shown by editors. */
    readonly doc?: string;
}

/**
 * A core library class: its callable members and, separately, the ones emitted as plain property
 * accesses such as `longitud` → `.length`, so the generator knows whether to emit a call.
 */
export interface CoreLibClass {
    readonly receiver?: DataType;
    /** JavaScript constructor is emitted as (`Mapa` → `Map`). Omitted means the class can't be instantiated. */
    readonly constructs?: string;
    /** Whether the name is an identifier the compiler puts in scope itself (`cliente`, `canal`), so it can be a parameter but never declared otherwise. Omitted means `false`. */
    readonly injected?: boolean;
    /**
     * The JavaScript class its instances are when the program runs (`Texto` → `String`). A class that names it is closed:
     * on a value of its type, a member that is not in this table is an error, also one of that JavaScript class written
     * with its JavaScript name (`toUpperCase`), which the error then translates (the JavaScript class is read only for that
     * message, see `CoreLibClasses.isNativeName`, and never makes a member valid).
     * Omitted leaves the class open: its values hold members the table can't know (the fields of a `bdo`).
     */
    readonly native?: string;
    /**
     * Whether its members are found only on a value typed as the class. On a receiver of unknown type (no type,
     * `cualquiera`) the members of the other classes are looked up by name, but not these: their names are common
     * names of fields (`mensaje`, `pila`), and a field of the user's called like one (`p.mensaje` on a parameter
     * without a type) must stay as written. Omitted means `false`.
     */
    readonly typedOnly?: boolean;
    readonly methods: Readonly<Record<string, CoreLibMember>>;
    readonly properties?: Readonly<Record<string, CoreLibMember>>;
}

/**
 * Shape of the whole core library: one entry per class name `C` (a layer's `ClassesEnum`), plus
 * the free functions that have no class to hang off.
 */
export interface CoreLib<C extends string = string> {
    readonly classes: Readonly<Record<C, CoreLibClass>>;
    /** Free functions rewritten to a different callee, keyed by their name in the source language (`imprimir` → `cliente.logger.info`). */
    readonly functions: Readonly<Record<string, string>>;
}

/**
 * A core library member found for a name written in source code.
 */
export interface ResolvedMember {
    /** Fully qualified name in the source language. */
    readonly qualifiedName: string;
    /** Its mapping: what it transpiles to and whether it is static. */
    readonly member: CoreLibMember;
    /** `true` if it is emitted as a property access (`.length`) instead of a call (`.split(...)`). */
    readonly isProperty: boolean;
}