import { literalStringValue } from "../../../chord/BDOSchema";
import { walkAST } from "../../../chord/walkAST";
import { Location } from "../../../chord/model/types";
import { File } from "../../../utils/File";
import { CollectorNode, ComponentNode, ContainerDeclarationNode, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordODBNode, DisChordTokenType, MessageNode } from "../../types";
import { ButtonIdIndex } from "../utils/ButtonIdIndex";

/** An id something is answered by, of one kind of component, and where it is written. */
export interface AnsweredId {
    readonly kind: ComponentNode['kind'];
    readonly id: string;
    readonly location: Location;
}

/** What a file tells about its buttons and who answers them, for the check across the files. */
export interface ButtonFacts {
    readonly file: File;
    /** The buttons and modals with a fixed id. */
    readonly declared: AnsweredId[];
    /** The ids an `alPulsarId` of the file listens to. */
    readonly heard: string[];
    /** What the `componente`s of the file answer. */
    readonly components: AnsweredId[];
    /** Whether it has an `evento interaccion`, which may answer any button by hand. */
    readonly handlesInteractions: boolean;
}

export class ButtonFactsReader {
    public static read (file: File, nodes: DisChordASTNode[]): ButtonFacts {
        const index = new ButtonIdIndex(nodes);
        // in the order an unanswered one is reported
        const ids: Record<ComponentNode['kind'], Map<string, Location>> = { boton: new Map(), menu: new Map(), modal: new Map() };
        const heard = new Set<string>();
        const components: AnsweredId[] = [];
        let handlesInteractions = false;

        const fixedId = (body: DisChordODBNode) => literalStringValue<DisChordNodeType, DisChordNode>(body.blocks['id']);
        const declare = (kind: ComponentNode['kind'], id: string | undefined, location: Location) => {
            if (id !== undefined) ids[kind].set(id, location);
        };
        // a button is reported where it is first written
        const addButton = (id: string | undefined, location: Location) => {
            if (id !== undefined && !ids.boton.has(id)) ids.boton.set(id, location);
        };

        nodes.forEach(node => walkAST<DisChordNodeType, DisChordNode>(node, current => {
            if (current.type === DisChordTokenType.CREAR_BOTON) addButton(fixedId(current.body), current.location);
            if (current.type === DisChordTokenType.CREAR_MENU) declare('menu', fixedId(current.body), current.location);
            if (current.type === DisChordTokenType.CREAR_MODAL) declare('modal', fixedId(current.body), current.location);
            if (current.type === DisChordTokenType.CREAR_MENSAJE) index.idsOf(current as MessageNode)?.fixed.forEach(id => addButton(id, current.location));
            if (current.type === DisChordTokenType.CREAR_CONTENEDOR) index.idsIn((current as ContainerDeclarationNode).body).forEach(id => addButton(id, current.location));
            if (current.type === DisChordTokenType.EVENTO && current.name === 'interaccion') handlesInteractions = true;

            if (current.type === DisChordTokenType.CREAR_COMPONENTE) {
                const { kind, body } = current as ComponentNode;
                // `ValidateComponentRule` has already asked for a fixed id
                components.push({ kind, id: fixedId(body)!, location: current.location });
            }

            if (current.type === DisChordTokenType.CREAR_RECOLECTOR) {
                const ids = (current as CollectorNode).methods.blocks['alPulsarId'] as DisChordODBNode | undefined;
                Object.keys(ids?.blocks ?? {}).forEach(id => heard.add(id));
            }
        }));

        const declared = Object.entries(ids).flatMap(([ kind, written ]) =>
            [ ...written ].map(([ id, location ]) => ({ kind: kind as ComponentNode['kind'], id, location })));

        return { file, declared, heard: [ ...heard ], components, handlesInteractions };
    }
}
