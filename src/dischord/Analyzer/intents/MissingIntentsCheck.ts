import { Location } from "../../../chord/model/types";
import { DisChordError } from "../../../errors/DisChordError";
import { ErrorLevel } from "../../../errors/types";
import { Directory } from "../../../utils/Directory";
import { File } from "../../../utils/File";
import { EventName, eventsMap, IntentName, IntentRequirement, PrefixCommandIntents, PrivilegedIntents } from "../../tables/mappings";
import { IntentFacts } from "./IntentFacts";

/** A warning of {@link MissingIntentsCheck}: always at a place of a file. */
export type IntentWarning = DisChordError & { readonly file: File; readonly location: Location };

/**
 * Warns about what the bot will never receive because `encender bot` does not ask Discord for the
 * Gateway Intent it comes with: an event (`mensajeCreado` without `MensajesDelServidor` nor
 * `MensajesDirectos`), the text of the messages (without `ContenidoDelMensaje`) and the commands
 * run with a prefix. It looks at every file of a compilation at once, since the events and the
 * commands are each in their own file and `encender bot` in another one.
 *
 * Only warns, and only when it is sure: with exactly one `encender bot` among the files (with none,
 * the files are not the whole bot; with several, which one starts it is not known) and, for the
 * prefix commands, with every prefix a literal. It never adds an intent itself. A warning is a
 * `DisChordError` of the analysis that is never thrown: it is reported with severity `warning`.
 *
 * @class MissingIntentsCheck
 */
export class MissingIntentsCheck {
    /** What else to do when the intent to add is privileged (`ContenidoDelMensaje` always is): switching it on in the developer portal. */
    private static readonly PrivilegedHint = ' Es privilegiada: añádela a \'intenciones\' y actívala también en el portal de Discord.';

    /**
     * @param {Directory} projectRoot - Root of the project, the paths of the messages are written from.
     */
    constructor (private readonly projectRoot: Directory) {}

    /**
     * The warnings of the files of a compilation: one per event and missing requirement (not one
     * per use), at the first file that declares the event, and the ones of the prefix commands, at
     * the prefix of `encender bot`.
     * @param {IntentFacts[]} files - The facts of every file compiled, in compilation order.
     * @returns {IntentWarning[]}
     */
    public warnings (files: IntentFacts[]): IntentWarning[] {
        const bots = files.filter(facts => facts.startBot !== undefined);

        if (bots.length !== 1) return [];

        const [ bot ] = bots;
        const startBot = bot.startBot!;
        const botName = `'encender bot' (${bot.file.relativeTo(this.projectRoot.absolutePath)})`;
        const firstUses = new Map<EventName, { file: File; location: Location }>();

        files.forEach(({ file, events }) => events.forEach(({ name, location }) => {
            if (!firstUses.has(name)) firstUses.set(name, { file, location });
        }));

        const eventWarnings = [ ...firstUses ].flatMap(([ name, { file, location } ]) => {
            const requirement = eventsMap[name].intents;

            if (!requirement) return [];

            return this.check(requirement, startBot.intents, file, location,
                `El evento '${name}' no llegará: ${botName} no pide ${this.quoted(requirement.anyOf)}.${this.portalHint(requirement.anyOf)}`,
                `En el evento '${name}' el contenido de los mensajes llegará vacío (salvo los que mencionan al bot y los privados): ${botName} no pide 'ContenidoDelMensaje'.${MissingIntentsCheck.PrivilegedHint}`);
        });

        const prefixCommands = startBot.textPrefix && files.some(facts => facts.hasPrefixCommands);
        const prefixWarnings = prefixCommands
            ? this.check(PrefixCommandIntents, startBot.intents, bot.file, startBot.prefixLocation,
                `Los comandos con prefijo no llegarán: ${botName} no pide ${this.quoted(PrefixCommandIntents.anyOf)}.`,
                `Los comandos con prefijo no funcionarán: sin 'ContenidoDelMensaje' el texto de los mensajes llega vacío y el bot no ve el prefijo (salvo si mencionan al bot o llegan por privado).${MissingIntentsCheck.PrivilegedHint}`)
            : [];

        const reader = files.find(facts => facts.readsMessages);
        const readWarnings = reader && !startBot.intents.has('ContenidoDelMensaje')
            ? [ this.warning(reader.file, reader.readsMessages!, `'leer mensajes' traerá los mensajes sin texto (salvo los del bot y los que lo mencionan): ${botName} no pide 'ContenidoDelMensaje'.${MissingIntentsCheck.PrivilegedHint}`) ]
            : [];

        return [ ...eventWarnings, ...prefixWarnings, ...readWarnings ];
    }

    /**
     * The warnings of a requirement the intents asked for do not meet, at one place: one if they
     * lack all of the ones of `anyOf`, and another if it asks for the text of the messages and they
     * lack `ContenidoDelMensaje`.
     * @private
     * @param {IntentRequirement} requirement - What has to be asked for.
     * @param {ReadonlySet<IntentName>} intents - The intents `encender bot` asks for.
     * @param {File} file - The file the warnings are at.
     * @param {Location} location - The place of the file the warnings are at.
     * @param {string} noneMessage - The warning when none of `anyOf` is asked for.
     * @param {string} contentMessage - The warning when `ContenidoDelMensaje` is needed and not asked for.
     * @returns {IntentWarning[]}
     */
    private check (requirement: IntentRequirement, intents: ReadonlySet<IntentName>, file: File, location: Location, noneMessage: string, contentMessage: string): IntentWarning[] {
        const warnings: IntentWarning[] = [];

        if (!requirement.anyOf.some(intent => intents.has(intent))) warnings.push(this.warning(file, location, noneMessage));
        if (requirement.content === true && !intents.has('ContenidoDelMensaje')) warnings.push(this.warning(file, location, contentMessage));

        return warnings;
    }

    /**
     * The intents, quoted and joined as alternatives: `'MensajesDelServidor' ni 'MensajesDirectos'`.
     * @private
     */
    private quoted (intents: readonly IntentName[]): string {
        return intents.map(intent => `'${intent}'`).join(' ni ');
    }

    /**
     * What else to do when the only intent an event can come with is privileged: switching it on in the developer portal.
     * @private
     */
    private portalHint (intents: readonly IntentName[]): string {
        if (intents.length !== 1 || !PrivilegedIntents.has(intents[0])) return '';

        return MissingIntentsCheck.PrivilegedHint;
    }

    /**
     * @private
     * @returns {IntentWarning} A warning of the analysis at a place of a file.
     */
    private warning (file: File, location: Location, message: string): IntentWarning {
        return new DisChordError({ phase: ErrorLevel.Analysis, message, location, file }) as IntentWarning;
    }
}
