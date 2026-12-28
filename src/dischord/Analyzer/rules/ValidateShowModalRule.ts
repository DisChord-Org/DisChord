import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { isIdentificatorNode } from "../../../chord/ast.guards";
import { FunctionNode, TokenType } from "../../../chord/model/types";
import { CollectorNode, ComponentNode, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordODBNode, DisChordTokenType, EventNode, ShowModalNode } from "../../types";

/**
 * `mostrar modal` answers an interaction: a command, a `componente boton` or `menu`, `evento interaccion` or the
 * function a collector calls on a press, whose first parameter is the interaction it answers.
 */
export class ValidateShowModalRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        // over the whole file: the function a collector calls may be declared outside its command
        let callbacks: { presses: Set<string>; others: Set<string> } | undefined;

        nodes.forEach(owner => {
            const answers = owner.type === DisChordTokenType.CREAR_COMANDO
                || (owner.type === DisChordTokenType.EVENTO && (owner as EventNode).name === 'interaccion')
                || (owner.type === DisChordTokenType.CREAR_COMPONENTE && (owner as ComponentNode).kind !== 'modal');

            const functions: FunctionNode<DisChordNodeType, DisChordNode>[] = [];

            this.walk([ owner ], current => {
                if (current.type === TokenType.Funcion) functions.push(current as FunctionNode<DisChordNodeType, DisChordNode>);
                if (current.type !== DisChordTokenType.MOSTRAR_MODAL) return;

                const modal = current as ShowModalNode;
                const { presses, others } = callbacks ??= this.collectorCallbacks(nodes);
                const callback = [ ...functions ].reverse().find(fn => presses.has(fn.id) || others.has(fn.id));

                if (callback) {
                    if (others.has(callback.id) || !callback.params.length) {
                        this.fail(`'mostrar modal' en un recolector va en la función de 'alPulsarId', que recibe la interacción: funcion ${callback.id}(interaccion) { ... }`, current);
                    }

                    modal.interaction = callback.params[0];
                }
                else if (answers) modal.fromCommand = owner.type === DisChordTokenType.CREAR_COMANDO;
                else this.fail(`'mostrar modal' responde a una interacción: solo va en un comando, un 'componente boton' o 'menu', el evento 'interaccion' o la función de un 'alPulsarId'.`, current);
            }, current => {
                if (current.type === TokenType.Funcion) functions.pop();
            });
        });
    }

    /** The names of the functions the collectors of the file call: on a press, and for anything else. */
    private collectorCallbacks (nodes: DisChordASTNode[]): { presses: Set<string>; others: Set<string> } {
        const presses = new Set<string>();
        const others = new Set<string>();
        const add = (to: Set<string>, value: DisChordASTNode | undefined) => {
            if (value && isIdentificatorNode(value)) to.add(value.value);
        };

        this.walk(nodes, current => {
            if (current.type !== DisChordTokenType.CREAR_RECOLECTOR) return;

            const { blocks } = (current as CollectorNode).methods;
            add(others, blocks['filtro']);
            add(others, blocks['alFinalizar']);
            Object.values((blocks['alPulsarId'] as DisChordODBNode | undefined)?.blocks ?? {}).forEach(value => add(presses, value));
        });

        return { presses, others };
    }
}
