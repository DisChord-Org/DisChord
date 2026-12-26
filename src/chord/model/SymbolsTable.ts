import { CompilerMetadata, Location, Symbol, SymbolKind, MetadataKey } from "./types";
import { ScopeOwnerRegistry, ScopeOwnerOptions } from "./ScopeOwnerRegistry";
import { DataType } from "./DataType";
import { ClassRegistry } from "./ClassRegistry";
import { CompilationMarks } from "./CompilationMarks";
import { ChordError } from "../../errors/ChordError";
import { ErrorLevel } from "../../errors/types";

/**
 * One lexical scope: the symbols declared in it plus its contextual compilation metadata.
 */
interface Scope {
    symbols: Map<string, Symbol>;
    metadata: Map<MetadataKey<unknown>, unknown>;
}

/**
 * Manages the hierarchical symbol table for the DisChord language.
 * 
 * This class handles lexical scoping (scopes) using a stack of maps. 
 * It allows for symbol registration, lookups across scope boundaries, 
 * and prevents duplicate declarations within the same scope.
 */
export class SymbolTable {
    /**
     * A stack of scopes. The first element is the global scope, and the last is the current
     * local scope.
     */
    private scopes: Scope[] = [ SymbolTable.createScope() ];

    /**
     * Scopes bound to the AST node that owns them (a class, a function, a command...), so every
     * pass and the generator reopening the same node land on the same symbols.
     */
    private readonly nodeScopes: WeakMap<object, Scope> = new WeakMap();

    /** Which node types own a scope for their body, and how that body runs. */
    private readonly scopeOwners: ScopeOwnerRegistry = new ScopeOwnerRegistry();

    /**
     * The classes declared in the file, so a member can be found from a class name and through inheritance.
     */
    public readonly classes: ClassRegistry = new ClassRegistry();

    /**
     * What the analyzer decided about how to emit the nodes of the tree, for the generator to read.
     */
    public readonly marks: CompilationMarks = new CompilationMarks();

    private static createScope(): Scope {
        return { symbols: new Map(), metadata: new Map() };
    }

    /**
     * Declares that nodes of `type` own a scope for their body (see {@link ScopeOwnerRegistry.register}).
     *
     * @param {string} type - The node type string.
     * @param {ScopeOwnerOptions} [options] - Whether the body runs in an async context and whether it
     * runs by itself or is only a block of the one that holds it.
     */
    public registerScopeOwner(type: string, options: ScopeOwnerOptions = {}): void {
        this.scopeOwners.register(type, options);
    }

    /**
     * Whether `node` owns a scope and is a body that runs by itself (a function, a class, a command...),
     * not just a block of another body (a loop).
     *
     * @param {{ type: string }} node - The AST node to check.
     * @returns {boolean}
     */
    public isCallable(node: { type: string }): boolean {
        return this.scopeOwners.isCallable(node.type);
    }

    /**
     * Whether the body of `node` always runs in an async context (see {@link registerScopeOwner}).
     *
     * @param {{ type: string }} node - The AST node to check.
     * @returns {boolean}
     */
    public hasAsyncBody(node: { type: string }): boolean {
        return this.scopeOwners.hasAsyncBody(node.type);
    }

    /**
     * @returns {ReadonlyMap<string, Symbol>} The symbols declared in the current scope, which a
     * class being declared hands to {@link ClassRegistry.register} as its members.
     */
    public get currentMembers(): ReadonlyMap<string, Symbol> {
        return this.currentScope.symbols;
    }

    /**
     * @returns {string | undefined} The parent of the class whose body is being visited (what `super`
     * stands for), or `undefined` outside a class or in one without a parent.
     */
    public get currentSuperClass(): string | undefined {
        const currentClass = this.getMetadata(CompilerMetadata.CurrentClass);

        return currentClass === undefined ? undefined : this.classes.superClassOf(currentClass);
    }

    /**
     * Whether `node` owns a scope for its body, i.e. whether the passes walking the tree must
     * {@link enterScope} it.
     *
     * @param {{ type: string }} node - The AST node to check.
     * @returns {boolean}
     */
    public ownsScope(node: { type: string }): boolean {
        return this.scopeOwners.owns(node.type);
    }

    /**
     * Enters the scope owned by `node`, creating it the first time the node is seen. The scope
     * outlives {@link exitScope}, so later passes reopening the node find what earlier ones
     * registered in it.
     *
     * @param {object} node - The AST node owning the scope.
     */
    public enterScope(node: object): void {
        let scope = this.nodeScopes.get(node);

        if (!scope) {
            scope = SymbolTable.createScope();
            this.nodeScopes.set(node, scope);
        }

        this.scopes.push(scope);
    }

    /**
     * Exits the current local scope and returns to the parent scope, without destroying it.
     * Prevents popping the global scope.
     */
    public exitScope(): void {
        if (this.scopes.length > 1) this.scopes.pop();
    }

    /**
     * Registers a new symbol in the current scope.
     *
     * @param {string} name - The identifier name of the symbol.
     * @param {Partial<Symbol>} info - Metadata, kind (Function, Variable, etc.) and, if already
     * known at registration time, `dataType` of the symbol. Most callers register variables
     * before their type can be resolved and leave this `undefined`, filling it in later via
     * {@link setDataType} once the "Tipos" analysis pass runs.
     * @param {Location} location - Source code coordinates for error reporting.
     * @throws {ChordError} If the identifier is already declared in the current scope.
     */
    public register(name: string, info: Partial<Symbol>, location: Location): void {
        const { symbols } = this.currentScope;

        if (symbols.has(name)) {
            throw new ChordError({
                phase: ErrorLevel.Analysis,
                message: `Identificador duplicado: '${name}' ya ha sido declarado en este ámbito.`,
                location
            });
        }

        symbols.set(name, {
            name,
            kind: info.kind || SymbolKind.Variable,
            metadata: {
                isAsync: info.metadata?.isAsync || false,
                isStatic: info.metadata?.isStatic || false,
                annotated: info.metadata?.annotated || false,
                importedParams: info.metadata?.importedParams,
                importedMembers: info.metadata?.importedMembers,
                isForeign: info.metadata?.isForeign
            },
            dataType: info.dataType,
            signature: info.signature
        });
    }

    /**
     * Assigns the resolved `dataType` to an already registered symbol, searching bottom-up from
     * the current scope to the global scope just like
     * {@link lookup}. Used by later analysis passes (e.g. the "Tipos" pass) that need the symbol
     * table fully populated by {@link register} before they can infer or validate a variable's
     * type — mutating the stored `Symbol` in place rather than re-registering it, since
     * `register` would reject the name as a duplicate.
     *
     * @param {string} name - The identifier name of the already registered symbol.
     * @param {DataType | undefined} dataType - The resolved type, or `undefined` if none
     * could be determined.
     * @returns {void} Silently does nothing if no symbol with that name is currently in scope.
     */
    public setDataType(name: string, dataType: DataType | undefined): void {
        const symbol = this.lookup(name);

        if (symbol) symbol.dataType = dataType;
    }

    /**
     * Searches for a symbol by its identifier name.
     * Performs a bottom-up search starting from the current scope up to the global scope.
     * 
     * @param {string} name - The identifier name to find.
     * @returns {Symbol | undefined} The symbol if found, otherwise undefined.
     */
    public lookup(name: string): Symbol | undefined {
        return this.findScope(scope => scope.symbols.has(name))?.symbols.get(name);
    }

    /**
     * @param {string} name - The identifier name to find.
     * @returns {Symbol[]} Every symbol of that name from the current scope up to the global one, innermost
     * first: the first is what {@link lookup} gives, the rest are the ones it hides.
     */
    public lookupAll(name: string): Symbol[] {
        return this.scopes
            .map(scope => scope.symbols.get(name))
            .filter((symbol): symbol is Symbol => symbol !== undefined)
            .reverse();
    }

    /**
     * @returns {string[]} The names of every symbol visible from the current scope.
     */
    public visibleNames(): string[] {
        return [ ...new Set(this.scopes.flatMap(scope => [ ...scope.symbols.keys() ])) ];
    }

    /**
     * Sets a compiler metadata value in the current active scope.
     * 
     * @template T
     * @param {MetadataKey<T>} key - The compiler metadata key.
     * @param {T} value - The value payload associated with the metadata key.
     */
    public setMetadata<T>(key: MetadataKey<T>, value: T): void {
        this.currentScope.metadata.set(key, value);
    }

    /**
     * Retrieves a compiler metadata value by searching bottom-up from the current active scope to the global scope.
     * 
     * @template T
     * @param {MetadataKey<T>} key - The compiler metadata key to look up.
     * @returns {T | undefined} The metadata value if found, otherwise undefined.
     */
    public getMetadata<T>(key: MetadataKey<T>): T | undefined {
        return this.findScope(scope => scope.metadata.has(key))?.metadata.get(key) as T | undefined;
    }

    /** The scope the names are being declared in: the last one entered. */
    private get currentScope(): Scope {
        return this.scopes[this.scopes.length - 1];
    }

    /**
     * The innermost scope, searching bottom-up from the current one to the global one, that satisfies `matches`.
     */
    private findScope(matches: (scope: Scope) => boolean): Scope | undefined {
        for (let i = this.scopes.length - 1; i >= 0; i--) {
            if (matches(this.scopes[i])) return this.scopes[i];
        }

        return undefined;
    }
}