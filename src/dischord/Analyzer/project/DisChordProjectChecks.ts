import { DisChordError } from "../../../errors/DisChordError";
import { ErrorLevel } from "../../../errors/types";
import { Directory } from "../../../utils/Directory";
import { File } from "../../../utils/File";
import { ComponentNode, DisChordASTNode } from "../../types";
import { IntentFacts } from "../intents/IntentFacts";
import { IntentWarning, MissingIntentsCheck } from "../intents/MissingIntentsCheck";
import { ButtonFacts, ButtonFactsReader } from "./ButtonFacts";

/** What one file tells the checks that need the whole bot. */
export interface ProjectFacts {
    readonly intents: IntentFacts;
    readonly buttons: ButtonFacts;
}

/** The checks across the files of a bot: the ones no file can make about itself. */
export class DisChordProjectChecks {
    public static factsOf (file: File, nodes: DisChordASTNode[]): ProjectFacts {
        return { intents: IntentFacts.of(file, nodes), buttons: ButtonFactsReader.read(file, nodes) };
    }

    /**
     * @param {Directory} projectRoot - Root of the project.
     * @param {ProjectFacts[]} files - The facts of every file compiled, in compilation order.
     * @returns {IntentWarning[]} What is only worth a warning.
     * @throws {DisChordError} If a button or a modal is answered by no one, when the files are a whole bot.
     */
    public static run (projectRoot: Directory, files: ProjectFacts[]): IntentWarning[] {
        DisChordProjectChecks.assertButtonsAnswered(files);

        return new MissingIntentsCheck(projectRoot).warnings(files.map(file => file.intents));
    }

    /** Seyfert runs every component that matches a press, and Discord takes only one answer. */
    private static assertOneComponentEach (files: ProjectFacts[]): void {
        const seen = new Set<string>();

        for (const { buttons } of files) {
            for (const { kind, id, location } of buttons.components) {
                const key = DisChordProjectChecks.keyOf(kind, id);

                if (seen.has(key)) throw new DisChordError({
                    phase: ErrorLevel.Analysis,
                    message: `Hay dos 'componente ${kind}' con el id '${id}': solo uno puede responder a cada pulsación.`,
                    location,
                    file: buttons.file
                });

                seen.add(key);
            }
        }
    }

    private static keyOf (kind: ComponentNode['kind'], id: string): string {
        return `${kind}:${id}`;
    }

    private static assertButtonsAnswered (files: ProjectFacts[]): void {
        // without the one `encender bot` the files may not be the whole bot
        if (files.filter(file => file.intents.startBot !== undefined).length !== 1) return;
        DisChordProjectChecks.assertOneComponentEach(files);
        if (files.some(file => file.buttons.handlesInteractions)) return;

        // a button may be declared in one file and listened to in another: only what nothing answers anywhere is certain
        const answered = new Set(files.flatMap(file => [ ...file.buttons.components.map(({ kind, id }) => DisChordProjectChecks.keyOf(kind, id)), ...file.buttons.heard.flatMap(id => [ DisChordProjectChecks.keyOf('boton', id), DisChordProjectChecks.keyOf('menu', id) ]) ]));

        for (const { buttons } of files) {
            const orphan = buttons.declared.find(({ kind, id }) => !answered.has(DisChordProjectChecks.keyOf(kind, id)));

            if (orphan) throw new DisChordError({
                phase: ErrorLevel.Analysis,
                message: orphan.kind === 'menu'
                    ? `Nadie responde al menú con id '${orphan.id}': escribe su 'componente menu' en 'src/componentes/' o escúchalo con 'alPulsarId' en un recolector.`
                    : orphan.kind === 'boton'
                    ? `Nadie responde al botón con id '${orphan.id}': escribe su 'componente boton' en 'src/componentes/' o escúchalo con 'alPulsarId' en un recolector.`
                    : `Nadie responde al modal con id '${orphan.id}': escribe su 'componente modal' en 'src/componentes/'.`,
                location: orphan.location,
                file: buttons.file
            });
        }
    }
}
