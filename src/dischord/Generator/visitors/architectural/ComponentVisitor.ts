import { providingContext } from "../VisitorContext";
import { SubGenerator } from '../../../../chord/Generator/SubGenerator';
import { TokenTypeUnion } from '../../../../chord/model/types';
import { ComponentNode, DisChordNode, DisChordNodeType, DisChordTokenType } from "../../../types";
import { ComponentScope, componentScopeNames } from '../../../tables/mappings';
import { GeneratedNames } from "../../names/GeneratedNames";
import { VisitorHelpers } from "../VisitorHelpers";

/**
 * Generator of a `componente`: a Seyfert `ComponentCommand` or `ModalCommand` matched by its id. Its actions ask of
 * whoever pressed the permissions a command asks of whoever runs it (not with `comoBot`), and whatever the code leaves unanswered is acknowledged so Discord does not report a failure.
 */
export default class ComponentVisitor extends SubGenerator<DisChordNodeType, DisChordNode> {
    public static triggerToken: TokenTypeUnion<DisChordTokenType> | undefined = DisChordTokenType.CREAR_COMPONENTE;

    /** What Seyfert calls each kind of component. */
    private static readonly Kinds: Readonly<Record<ComponentNode['kind'], { baseClass: string; componentType?: string }>> = {
        boton: { baseClass: 'ComponentCommand', componentType: 'Button' },
        menu: { baseClass: 'ComponentCommand', componentType: 'StringSelect' },
        modal: { baseClass: 'ModalCommand' }
    };

    visit (node: ComponentNode): string {
        const { body } = node;
        const isModal = node.kind === 'modal';
        const { baseClass, componentType } = ComponentVisitor.Kinds[node.kind];

        const scope = componentScopeNames(node.kind)
            .map(name => `const ${name} = ${ComponentScope[name]};`)
            .join('\n');

        const { id, filtro, code } = this.withinScope(node, () => ({
            id: this.parent.visit(body.blocks['id']),
            filtro: body.blocks['filtro'] ? this.parent.visit(body.blocks['filtro']) : undefined,
            code: VisitorHelpers.renderStatements(this.parent, body.body)
        }));

        // whoever pressed is held to the permissions a command asks of whoever runs it, unless it is `comoBot`
        const invoker = node.asBot ? '' : 'contexto, ';

        // a press is acknowledged in place; a modal has no message to update, so its answer is taken back
        const acknowledge = isModal
            ? 'await contexto.deferReply(true).then(() => contexto.deleteResponse()).catch(() => {});'
            : 'await contexto.deferUpdate().catch(() => {});';

        // a press the filter turns down is acknowledged too: nobody else is going to answer it
        const filterMethod = filtro === undefined ? '' : `
            async filter(contexto) {
                ${scope}
                const ctx = { cliente, ${invoker}componente: contexto };
                if (await (${filtro})) return true;

                if (!interaccion.replied) ${acknowledge}
                return false;
            }
        `;

        return `
            ${GeneratedNames.importStatement('component')}

            export default class ${GeneratedNames.componentClassName(node.name)} extends ${baseClass} {
                ${componentType ? `componentType = '${componentType}';` : ''}
                customId = ${id};
                ${filterMethod}
                async run(contexto) {
                    ${scope}
                    const ctx = { cliente, ${invoker}componente: contexto };

                    try {
                        ${providingContext(node.providesContext, code, 'servidor: servidorId')}
                    } finally {
                        if (!interaccion.replied) ${acknowledge}
                    }
                }
            }
        `;
    }
}
