import { NodeMarks } from "./NodeMarks";

/**
 * How a method call on a receiver whose class is not known is emitted, when it isn't by the member's
 * name: as a call to `member` on the receiver, or as a call to the runtime helper `helper` with the
 * receiver as its first argument, followed by `names` as texts.
 */
export type CallDispatch = { readonly member: string } | { readonly helper: string; readonly names?: readonly string[] };

/**
 * What the analyzer decided about how to emit the nodes of the tree, kept by node so the generator
 * only has to read it — the analyzer decides, the generator translates. Each decision is a
 * {@link NodeMarks} the analyzer writes with `set` and the generator reads with `get`/`has`.
 */
export class CompilationMarks {
    /** Calls the analyzer decided must be awaited. */
    public readonly awaited = new NodeMarks();

    /**
     * The name each member access is emitted with: the JavaScript name of the core library member
     * it stands for, or the name as written when it doesn't (a field, a member of the user).
     */
    public readonly members = new NodeMarks<string>();

    /**
     * The names a member reached through `super` is tried with, in order, when the parent class comes
     * from another file: the written one first, then the JavaScript ones it stands for.
     */
    public readonly superFallbacks = new NodeMarks<readonly string[]>();

    /**
     * The runtime helper a property read is emitted through (`chordLongitud(p)`, which picks at run
     * time) instead of as `receiver.name`.
     */
    public readonly memberHelpers = new NodeMarks<string>();

    /**
     * The name a call to a free function is emitted with: the runtime helper of the core library function it
     * stands for (`esperar` -> `chordEsperar`), or the name as written when it stands for none.
     */
    public readonly callees = new NodeMarks<string>();

    /**
     * The JavaScript an access to a static core library member is emitted as (`Mates.PI` -> `Math.PI`).
     */
    public readonly statics = new NodeMarks<string>();

    /** Calls on a receiver whose class is not known that the analyzer decided to emit differently. */
    public readonly dispatches = new NodeMarks<CallDispatch>();

    /**
     * Expressions of an interpolated text that are a `booleano`, so they are emitted as
     * `verdadero`/`falso` and not as `true`/`false`.
     */
    public readonly booleans = new NodeMarks();
}
