import { walkAST } from "../../../chord/walkAST";
import { literalStringValue } from "../../../chord/BDOSchema";
import { Location, TokenType } from "../../../chord/model/types";
import { File } from "../../../utils/File";
import { CommandNode, DiscordAction, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType, EventNode, IgnoreCommandType, StartBotNode } from "../../types";
import { EventName, IgnoreCommandTypes, IntentName } from "../../tables/mappings";
import { startBotPrefixes } from "../../tables/schemas";

/** An `evento` of a file, with where it is written. */
export interface EventUse {
    name: EventName;
    location: Location;
}

/** What `encender bot` asks Discord for. */
export interface StartBotFacts {
    /** The intents of `intenciones` (none if it is not written). */
    intents: ReadonlySet<IntentName>;
    /** Whether a prefix is written that is not `/` (commands run from a message); `false` too if a prefix is not a literal, since then it is not known. */
    textPrefix: boolean;
    /** Where `prefijo` is written. */
    prefixLocation: Location;
}

/**
 * What a file tells about the Gateway Intents of the bot: the events it declares, whether it
 * declares a command that can be run with a prefix, and its `encender bot`. Each file only knows
 * its own part; `MissingIntentsCheck` puts the ones of a project together.
 *
 * @class IntentFacts
 */
export class IntentFacts {
    /**
     * @param {File} file - The file the facts are of.
     * @param {EventUse[]} events - The events the file declares.
     * @param {boolean} hasPrefixCommands - Whether the file declares a command that does not `ignorar "Mensajes"`.
     * @param {StartBotFacts} [startBot] - Its `encender bot`, if it has one.
     */
    private constructor (
        public readonly file: File,
        public readonly events: readonly EventUse[],
        public readonly hasPrefixCommands: boolean,
        public readonly startBot?: StartBotFacts,
        /** Where the file reads the messages of a channel, if it does. */
        public readonly readsMessages?: Location
    ) {}

    /**
     * Reads the facts of a file from its top-level declarations, once analyzed: an event, a command
     * and `encender bot` are only declared there, and the analysis has already rejected an unknown
     * event and an `intenciones` that is not a list of known literal intents.
     * @param {File} file - The file.
     * @param {DisChordASTNode[]} nodes - The top-level nodes of the file.
     * @returns {IntentFacts}
     */
    public static of (file: File, nodes: DisChordASTNode[]): IntentFacts {
        const events = nodes
            .filter((node): node is EventNode => node.type === DisChordTokenType.EVENTO)
            .map(node => ({ name: node.name as EventName, location: node.location }));

        const hasPrefixCommands = nodes
            .filter((node): node is CommandNode => node.type === DisChordTokenType.CREAR_COMANDO)
            .some(node => IgnoreCommandTypes[literalStringValue(node.body.blocks['ignorar']) ?? ''] !== IgnoreCommandType.Message);

        const startBot = nodes.find((node): node is StartBotNode => node.type === DisChordTokenType.ENCENDER_BOT);

        let readsMessages: Location | undefined;

        nodes.forEach(node => walkAST<DisChordNodeType, DisChordNode>(node, current => {
            if (current.type === DisChordTokenType.ACCION && current.action === DiscordAction.LeerMensajes) readsMessages ??= current.location;
        }));

        return new IntentFacts(file, events, hasPrefixCommands, startBot && IntentFacts.startBotFacts(startBot), readsMessages);
    }

    /**
     * @private
     * @param {StartBotNode} node - The `encender bot` of the file.
     * @returns {StartBotFacts}
     */
    private static startBotFacts (node: StartBotNode): StartBotFacts {
        const intents = node.object.blocks['intenciones'];
        const prefixes = startBotPrefixes(node.object);
        const literals = prefixes.items.map(prefix => literalStringValue(prefix));

        return {
            intents: new Set(intents?.type === TokenType.LISTA ? intents.body.map(item => literalStringValue(item) as IntentName) : []),
            textPrefix: !literals.includes(undefined) && literals.some(prefix => prefix !== '/'),
            prefixLocation: prefixes.node.location
        };
    }
}
