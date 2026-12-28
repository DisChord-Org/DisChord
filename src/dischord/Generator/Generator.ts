import MenuDeclarationVisitor from "./visitors/components/MenuDeclarationVisitor";
import ContainerVisitor from "./visitors/components/ContainerVisitor";
import ShowModalVisitor from "./visitors/features/ShowModalVisitor";
import ModalDeclarationVisitor from "./visitors/components/ModalDeclarationVisitor";
import ComponentVisitor from "./visitors/architectural/ComponentVisitor";
import { DisChordASTNode, DisChordNode, DisChordNodeType } from "../types";

import { Generator } from "../../chord/Generator/Generator";
import { SubGenerator, SubGeneratorClass } from "../../chord/Generator/SubGenerator";

import ClientInitVisitor from './visitors/architectural/ClientInitVisitor';
import CommandVisitor from './visitors/architectural/CommandVisitor';
import EventVisitor from './visitors/architectural/EventVisitor';
import { byTriggerToken } from "../../chord/DelegateRegistry";
import ButtonVisitor from "./visitors/components/ButtonVisitor";
import ButtonDeclarationVisitor from "./visitors/components/ButtonDeclarationVisitor";
import ActionRowVisitor from "./visitors/components/ActionRowVisitor";
import CommandOptionVisitor from "./visitors/components/CommandOptionVisitor";
import EmbedVisitor from "./visitors/components/EmbedVisitor";
import EmbedDeclarationVisitor from "./visitors/components/EmbedDeclarationVisitor";
import CollectorVisitor from "./visitors/features/CollectorVisitor";
import MessageVisitor from "./visitors/features/MessageVisitor";
import ActionVisitor from "./visitors/features/ActionVisitor";

/**
 * Main generator class for DisChord: the base `Generator` with the dialect's sub-generators added
 * to its registry. Node dispatch and the statement-parens decision are inherited, so chord's nodes
 * go through exactly the same path here as in the base language.
 */
export class DisChordGenerator extends Generator<DisChordNodeType, DisChordNode> {
    /**
     * The inventory of specialists.
     * Adding a class here will register it into the all system.
     */
    private static readonly DisChordSubGenerators: SubGeneratorClass<DisChordNodeType, DisChordNode>[] = [
        ClientInitVisitor, CommandVisitor, EventVisitor, ComponentVisitor,
        ButtonVisitor, ButtonDeclarationVisitor, ActionRowVisitor,
        CommandOptionVisitor, EmbedVisitor, EmbedDeclarationVisitor,
        CollectorVisitor, MessageVisitor, ActionVisitor,
        ModalDeclarationVisitor, ShowModalVisitor, ContainerVisitor, MenuDeclarationVisitor
    ];

    /**
     * {@link DisChordSubGenerators} indexed by node type. The base generator keeps its own index
     * for chord's nodes; this one is asked first and the base one answers the rest.
     * @private
     * @static
     */
    private static readonly DisChordVisitorsByType = byTriggerToken(DisChordGenerator.DisChordSubGenerators);

    /**
     * Populates the local IoC context with the dialect's sub-generators and then chord's. The base
     * constructor calls this override once, so nothing is registered twice.
     * @protected
     */
    protected registerVisitors (): void {
        DisChordGenerator.DisChordSubGenerators.forEach(instance => {
            this.register(instance as SubGeneratorClass<DisChordNodeType, DisChordNode>);
        })

        super.registerVisitors();
    }

    /**
     * Answers the dialect's sub-generators for the node types they own, and chord's own for the rest.
     * @override
     * @param node - The node about to be generated.
     */
    protected override visitorFor(node: DisChordASTNode): SubGenerator<DisChordNodeType, DisChordNode> | undefined {
        const VisitorClass = DisChordGenerator.DisChordVisitorsByType.get(node.type);

        return VisitorClass ? this.get(VisitorClass) : super.visitorFor(node);
    }
}