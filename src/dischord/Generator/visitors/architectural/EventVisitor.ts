import { providingContext } from "../VisitorContext";
import { DisChordNode, DisChordNodeType, DisChordTokenType, EventNode } from "../../../types";
import { GeneratedNames } from "../../names/GeneratedNames";
import { SubGenerator } from '../../../../chord/Generator/SubGenerator';
import { TokenTypeUnion } from '../../../../chord/model/types';
import { VisitorHelpers } from "../VisitorHelpers";
import { eventParamNames, eventParamSignature, eventGuildSource, eventsMap } from '../../../tables/mappings';

/**
 * Generator class responsible for generating code related to listeners in DisChord.
 */
export default class EventVisitor extends SubGenerator<DisChordNodeType, DisChordNode> {
    /**
     * The node type string that triggers the activation of this specific sub-generator.
     * @public
     * @static
     */
    public static triggerToken: TokenTypeUnion<DisChordTokenType> | undefined = DisChordTokenType.EVENTO;
    
    /**
     * Generates code for a EventNode, which represents a listener in DisChord. `node.name`'s
     * validity is guaranteed by the Analyzer's `ValidateEventRule`.
     * @param node The EventNode representing the listener to generate code for.
     * @returns The generated code for the listener.
     */
    visit (node: EventNode): string {
        const event = eventsMap[node.name];

        const body = this.withinScope(node, () => VisitorHelpers.renderStatements(this.parent, node.body));

        const guard = event.guard ? `if (${event.guard}) return;` : '';
        const derived = Object.entries(event.derived ?? {}).map(([ name, expression ]) => `const ${name} = ${expression};`).join('\n');
        const normalized = Object.entries(event.normalized ?? {}).map(([ name, expression ]) => `${name} = ${expression};`).join('\n');
        const data = event.once ? `{ name: '${event.name}', once: true }` : `{ name: '${event.name}' }`;

        const ctxParams = eventParamNames(event).filter(param => param === 'cliente' || param === 'mensaje');
        const server = eventGuildSource(node.name);
        const handled = providingContext(node.providesContext, body, `evento: '${node.name}'${server ? `, servidor: ${server}` : ''}`);
        const ctxDeclaration = `const ctx = { ${ctxParams.join(', ')} };`;

        const eventBody: string = `
            ${GeneratedNames.importStatement('event')}

            export default createEvent({
                data: ${data},
                async run(${eventParamSignature(event)}) {
                ${guard}
                ${derived}
                ${normalized}
                ${ctxDeclaration}
                ${handled}
                }
            });
        `;

        return eventBody;
    }
}