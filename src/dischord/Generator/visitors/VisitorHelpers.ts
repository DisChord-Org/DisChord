import { JSFallback } from "../../../chord/BDOSchema";
import { BDOResolver } from "../../../chord/Generator/BDOResolver";
import { Generator } from "../../../chord/Generator/Generator";
import { TokenType } from "../../../chord/model/types";
import { DisChordError } from "../../../errors/DisChordError";
import { ErrorLevel } from "../../../errors/types";
import { DisChordASTNode, DisChordNode, DisChordNodeType, DisChordODBNode } from "../../types";

/**
 * What the DisChord visitors share when they translate a node: checking that it is a BDO, resolving
 * a BDO against a schema and rendering the statements of a body.
 */
export class VisitorHelpers {
    /**
     * Asserts that the node a component visitor was handed is a BDO. An internal consistency check:
     * every caller already confirmed it, so a malformed `.chord` file never reaches it.
     * @param node - The node to translate.
     * @throws {DisChordError} If it is not a BDO.
     */
    public static assertBDO (node: DisChordASTNode): asserts node is DisChordODBNode {
        if (node.type !== TokenType.BDO) throw new DisChordError({
            phase: ErrorLevel.Compiler,
            message: `Se esperaba un BDO, se recibió '${node.type}'`,
            location: node.location
        });
    }

    /**
     * A `BDOResolver` bound to how `generator` visits an expression: the one every DisChord visitor
     * that resolves a BDO against a schema builds.
     * @param generator - The generator whose `visit` renders the BDO's expressions.
     * @returns {BDOResolver<DisChordNodeType, DisChordNode>} The resolver.
     */
    public static resolverFor (generator: Generator<DisChordNodeType, DisChordNode>): BDOResolver<DisChordNodeType, DisChordNode> {
        return new BDOResolver<DisChordNodeType, DisChordNode>(expression => generator.visit(expression));
    }

    /**
     * Renders the statements of a command or event body, one per line, indented and terminated by `;`.
     * @param generator - The generator that visits each statement.
     * @param nodes - The statements of the body.
     * @returns {string} The statements joined with newlines.
     */
    public static renderStatements (generator: Generator<DisChordNodeType, DisChordNode>, nodes: DisChordASTNode[]): string {
        return nodes.map(node => "    " + generator.visit(node) + ";").join('\n');
    }
    /** Whether an optional field of a resolved block was written. */
    public static given (value: string | undefined): boolean {
        return value !== undefined && value !== JSFallback.Undefined;
    }
}
