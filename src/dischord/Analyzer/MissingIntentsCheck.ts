import { Location } from "../../chord/model/types";
import { DisChordError } from "../../errors/DisChordError";
import { ErrorLevel } from "../../errors/types";
import { Directory } from "../../utils/Directory";
import { File } from "../../utils/File";
import { EventName, eventsMap, IntentName, IntentRequirement, PrefixCommandIntents, PrivilegedIntents } from "../tables/mappings";
import { IntentFacts } from "./IntentFacts";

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
    /**
     * @param {Directory} projectRoot - Root of the project, the paths of the messages are written from.
     */
    constructor (private readonly projectRoot: Directory) {}

    /**
     * The warnings of the files of a compilation: one per event and missing requirement (not one
     * per use), at the first file that declares the event, and the ones of the prefix commands, at
     * the prefix of `encender bot`.
     * @param {IntentFacts[]} files - The facts of every file compiled, in compilation order.
     * @returns {DisChordError[]}
     */
    public warnings (files: IntentFacts[]): DisChordError[] {
        const bots = files.filter(facts => facts.startBot !== undefined);

        if (bots.length !== 1) return [];

        const { intents } = bots[0].startBot!;
        const botName = `'encender bot' (${bots[0].file.relativeTo(this.projectRoot.absolutePath)})`;
        const firstUses = new Map<EventName, { file: File; location: Location }>();

        files.forEach(({ file, events }) => events.forEach(({ name, location }) => {
            if (!firstUses.has(name)) firstUses.set(name, { file, location });
        }));

        const eventWarnings = [ ...firstUses ].flatMap(([ name, { file, location } ]) => {
            const requirement = eventsMap[name].intents;

            if (!requirement) return [];

            const missing = this.missing(requirement, intents);
            const warnings: DisChordError[] = [];

            if (missing.anyOf) {
                warnings.push(this.warning(file, location,
                    `El evento '${name}' no llegará: ${botName} no pide ${this.quoted(requirement.anyOf)}.${this.portalHint(requirement.anyOf)}`));
            }

            if (missing.content) {
                warnings.push(this.warning(file, location,
                    `En el evento '${name}' el contenido de los mensajes llegará vacío (salvo los que mencionan al bot y los privados): ${botName} no pide 'ContenidoDelMensaje'.${this.portalHint([ 'ContenidoDelMensaje' ])}`));
            }

            return warnings;
        });

        return [ ...eventWarnings, ...this.prefixWarnings(bots[0], files.some(facts => facts.hasPrefixCommands)) ];
    }

    /**
     * The warnings of the commands run with a prefix, if the bot has a prefix other than `/` and
     * some command that can be run with it.
     * @private
     * @param {IntentFacts} bot - The facts of the file of `encender bot`.
     * @param {boolean} hasPrefixCommands - Whether some file compiled declares a command that can be run with a prefix.
     * @returns {DisChordError[]}
     */
    private prefixWarnings ({ file, startBot }: IntentFacts, hasPrefixCommands: boolean): DisChordError[] {
        const { textPrefix, intents, prefixLocation } = startBot!;

        if (!textPrefix || !hasPrefixCommands) return [];

        const missing = this.missing(PrefixCommandIntents, intents);
        const warnings: DisChordError[] = [];

        if (missing.anyOf) {
            warnings.push(this.warning(file, prefixLocation,
                `Los comandos con prefijo no llegarán: 'encender bot' no pide ${this.quoted(PrefixCommandIntents.anyOf)}.${this.portalHint(PrefixCommandIntents.anyOf)}`));
        }

        if (missing.content) {
            warnings.push(this.warning(file, prefixLocation,
                `Los comandos con prefijo no funcionarán: sin 'ContenidoDelMensaje' el texto de los mensajes llega vacío y el bot no ve el prefijo (salvo si mencionan al bot o llegan por privado).${this.portalHint([ 'ContenidoDelMensaje' ])}`));
        }

        return warnings;
    }

    /**
     * What of `requirement` the intents asked for lack: any of the ones of `anyOf`, and, if it asks
     * for the text of the messages, `ContenidoDelMensaje`.
     * @private
     */
    private missing (requirement: IntentRequirement, intents: ReadonlySet<IntentName>): { anyOf: boolean; content: boolean } {
        return {
            anyOf: !requirement.anyOf.some(intent => intents.has(intent)),
            content: requirement.content === true && !intents.has('ContenidoDelMensaje')
        };
    }

    /**
     * The intents, quoted and joined as alternatives: `'MensajesDelServidor' ni 'MensajesDirectos'`.
     * @private
     */
    private quoted (intents: readonly IntentName[]): string {
        return intents.map(intent => `'${intent}'`).join(' ni ');
    }

    /**
     * What else to do when the intent to add is privileged: switching it on in the developer portal.
     * @private
     */
    private portalHint (intents: readonly IntentName[]): string {
        if (intents.length !== 1 || !PrivilegedIntents.has(intents[0])) return '';

        return ' Es privilegiada: añádela a \'intenciones\' y actívala también en el portal de Discord.';
    }

    /**
     * @private
     * @returns {DisChordError} A warning of the analysis at a place of a file.
     */
    private warning (file: File, location: Location, message: string): DisChordError {
        return new DisChordError({ phase: ErrorLevel.Analysis, message, location, file });
    }
}
