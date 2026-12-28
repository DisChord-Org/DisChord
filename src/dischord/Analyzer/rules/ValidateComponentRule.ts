import { AnalysisRule } from "../../../chord/Analyzer/AnalysisRule";
import { literalStringValue } from "../../../chord/BDOSchema";
import { LiteralNode, TokenType } from "../../../chord/model/types";
import { ComponentSchema } from "../../tables/schemas";
import { ComponentNode, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType } from "../../types";

/**
 * A `componente` only takes `id`, `filtro` and `comoBot`. Its `id` is a fixed text, because Seyfert routes the presses
 * by it, and `comoBot` is written as `verdadero` or `falso`: what it turns off is read without running the bot.
 */
export class ValidateComponentRule extends AnalysisRule<DisChordNodeType, DisChordNode> {
    private static readonly Properties: readonly string[] = ComponentSchema.fields.map(field => String(field.key));

    /**
     * @override
     */
    check (nodes: DisChordASTNode[]): void {
        this.walk(nodes, current => {
            if (current.type !== DisChordTokenType.CREAR_COMPONENTE) return;

            const { blocks } = (current as ComponentNode).body;

            Object.entries(blocks).forEach(([ key, value ]) => {
                if (!ValidateComponentRule.Properties.includes(key)) this.fail(`Un componente no tiene la propiedad '${key}': solo 'id', 'filtro' y 'comoBot'.`, value);
            });

            if (literalStringValue<DisChordNodeType, DisChordNode>(blocks['id']) === undefined) this.fail(`El 'id' de un componente es un texto fijo.`, blocks['id']);

            const asBot = blocks['comoBot'] as LiteralNode<DisChordNodeType> | undefined;
            if (!asBot) return;
            if (asBot.type !== TokenType.LITERAL || typeof asBot.value !== 'boolean') this.fail(`'comoBot' se escribe como 'verdadero' o 'falso'.`, asBot);

            (current as ComponentNode).asBot = asBot.value as boolean;
        });
    }
}
