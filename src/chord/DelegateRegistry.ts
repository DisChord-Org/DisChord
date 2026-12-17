/**
 * The constructor of a delegate: it is built with the orchestrator it works for.
 * @template O - The orchestrator (a `Parser`, a `Generator`).
 * @template D - The delegate it builds (a `SubParser`, a `SubGenerator`).
 */
export type DelegateConstructor<O, D> = new (parent: O) => D;

/**
 * Dependency injection container shared by the orchestrators of the phases: `ParserContext` registers
 * the SubParsers of a `Parser`, `GeneratorContext` the SubGenerators of a `Generator`. Only registered
 * classes can be resolved, and each one is built once, lazily, with the owner as its parent.
 * @template O - The orchestrator that owns the registry and is injected into every delegate.
 * @template D - The base class of the delegates.
 */
export class DelegateRegistry<O, D> {
    /** The classes that may be resolved. */
    private readonly registry: Set<DelegateConstructor<O, D>> = new Set();

    /** The delegates built so far, one per class. */
    private readonly instances: Map<DelegateConstructor<O, D>, D> = new Map();

    /** The orchestrator every delegate is built with. */
    private owner!: O;

    /**
     * @param label - How the errors of the registry name it (`ParserContext`, `GeneratorContext`).
     */
    constructor (private readonly label: string) {}

    /** Sets the orchestrator the delegates are built with; the orchestrator calls it on itself. */
    protected setOwner (owner: O): this {
        this.owner = owner;
        return this;
    }

    /** Allows `cls` to be resolved. */
    public register<S extends D>(cls: DelegateConstructor<O, S>): void {
        this.registry.add(cls);
    }

    /**
     * Answers the one instance of `cls`, building it with the owner the first time.
     * @throws {Error} When `cls` was not registered, or no owner was set yet.
     */
    public get<S extends D>(cls: DelegateConstructor<O, S>): S {
        if (!this.registry.has(cls)) throw new Error(`[${this.label}] Error de seguridad: La clase ${cls.name} aún no se ha registrado.`);

        let instance = this.instances.get(cls);

        if (!instance) {
            if (!this.owner) throw new Error(`[${this.label}] Intento de instanciación sin Parent.`);

            instance = new cls(this.owner);
            this.instances.set(cls, instance);
        }

        return instance as S;
    }
}

/**
 * Indexes the delegate classes of a phase by the token each one answers to, so routing is a lookup
 * instead of a scan per node. The first class of a repeated trigger wins, like `Array.prototype.find`,
 * and a class without a trigger is left out.
 * @template C - The delegate class: anything that declares the token it answers to.
 * @param classes - The static list of the phase.
 * @returns One class per trigger token.
 */
export function byTriggerToken<C extends { triggerToken: string | undefined }>(classes: readonly C[]): ReadonlyMap<string, C> {
    const index = new Map<string, C>();

    for (const delegate of classes) {
        if (delegate.triggerToken !== undefined && !index.has(delegate.triggerToken)) {
            index.set(delegate.triggerToken, delegate);
        }
    }

    return index;
}
