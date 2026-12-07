import { MetadataKey } from "../chord/model/symbolTypes";

/**
 * The compiler-tracked state of the Discord dialect, by key (the state of the base language is in
 * `CompilerMetadata`): what the analyzer works out about a command or an event and keeps in its scope,
 * for the generator and the rules after it.
 */
export class DisChordMetadata {
    /** The expression the enclosing command or event reads its server from, for the calls that need one. */
    public static readonly ContextServer = new MetadataKey<string>('contextServer');
}
