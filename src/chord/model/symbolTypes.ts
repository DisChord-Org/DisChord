/**
 * @file symbolTypes.ts
 * @description What the analyzer records about a name: the kinds of symbols, the metadata the compiler keeps while it analyzes, and the entry of the symbol table.
 */

import type { DataType } from "./DataType";

/**
 * Defines the operational categories of symbols encountered during semantic analysis.
 * Used by the Symbol Table to differentiate identifiers and enforce type-checking boundaries.
 * @enum {number}
 */
export enum SymbolKind {
    /** Represents a mutable or immutable variable allocation binding. */
    Variable,
    
    /** Represents a reusable routine block declaration with scoped parameters. */
    Function,
    
    /** Represents an object-oriented structural blueprint definition wrapper. */
    Class,
    
    /** Represents an isolated state field or member attribute locked inside a Class context. */
    Property,

    /**
     * Represents a named block declared by an extension layer (e.g. DisChord's `comando`/`evento`)
     * whose semantics are opaque to the core compiler. The engine only tracks that the name is
     * taken in the current scope (for duplicate-declaration detection); it has no notion of
     * inheritance, members, or instantiation like it does for `Class`.
     */
    Declaration
};

/**
 * A key of the compiler-tracked state stored per-scope in the Symbol Table, typed with what it holds.
 * Unlike user-declared symbols, this is compiler-owned state used during analysis and generation to
 * track contextual information across nested scopes — e.g. the class whose body is being analyzed.
 * Keys are objects, not names, so a dialect declares its own next to the code that uses them and
 * no two can clash. See {@link CompilerMetadata} for the ones of the base language.
 * @template T The type of the value kept under the key.
 */
export class MetadataKey<T> {
    /** Never set: it only makes keys of different value types different types. */
    declare private readonly valueType?: T;

    /**
     * @param {string} name - What the key is for, as the debugger shows it.
     */
    public constructor (public readonly name: string) {}
}

/**
 * The compiler-tracked state of the base language, by key.
 */
export class CompilerMetadata {
    /** The name of the class whose body is being analyzed. */
    public static readonly CurrentClass = new MetadataKey<string>('currentClass');
}

export interface ImportedMember {
    isAsync: boolean;
    params: readonly ImportedParameter[] | undefined;
}

/** A parameter of an imported function. `optional` is whether a call may leave it out. */
export interface ImportedParameter {
    name: string;
    optional: boolean;
}

/**
 * Represents an entry in the compiler's Symbol Table.
 * @interface Symbol
 */
export interface Symbol {
    /** The identifier name of the symbol */
    name: string;
    /** The structural category of the symbol */
    kind: SymbolKind;
    /** Compile-time flags and metadata modifier properties */
    metadata: {
        isAsync?: boolean;
        isStatic?: boolean;
        /** Whether it is a variable or parameter written with `tipo`, and not one whose type was inferred or given by a dialect. */
        annotated?: boolean;
        /** For an imported function whose Chord source says them: its parameters, for a call that names them. */
        importedParams?: readonly ImportedParameter[];
        /** For an import: the functions of a module imported without braces, or the `@fijar` methods of an imported class. */
        importedMembers?: ReadonlyMap<string, ImportedMember>;
        /** Whether it was imported from plain JavaScript (Node or a package), of which nothing is known. */
        isForeign?: boolean;
    };
    /**
     * The symbol's resolved type, if any. Unlike `VariableNode.dataType` — which only ever holds
     * what the user literally wrote after `tipo` — this is the *final* answer: an explicit
     * annotation, or the type inferred from a literal (or homogeneous array literal) initializer
     * when no annotation was written — `cualquiera` if a reassignment of such a variable has
     * another type or one that can't be inferred. Left `undefined` at registration time (Analyzer Pass 2,
     * `BindDeclarationsRule`) and filled in afterwards by Pass 3 (`ResolveVariableTypesRule`, via
     * `SymbolTable.setDataType`), once the whole file's declarations are visible.
     */
    dataType?: DataType;
    /**
     * For a function: one entry per parameter (`undefined` for one written without a type) and the type
     * it returns, if known. `annotated` says whether the signature declares any type (a parameter's or
     * the return's), which is what turns on checking the arguments of a call; `returns` is then the
     * declared return type if there is one, and otherwise the one inferred from the body of the function.
     */
    signature?: {
        params: (DataType | undefined)[];
        /** The name of each parameter, aligned with `params`. */
        names: string[];
        returns?: DataType;
        annotated: boolean;
    };
};
