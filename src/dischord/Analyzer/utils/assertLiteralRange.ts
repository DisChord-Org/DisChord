import { LiteralNode, TokenType } from "../../../chord/model/types";
import { DisChordNodeType, DisChordODBNode } from "../../types";

/** Rejects a block that writes a `minimo` over its `maximo`; values only known when the bot runs are not looked at. */
export function assertLiteralRange (block: DisChordODBNode, fail: (message: string, at: LiteralNode<DisChordNodeType>) => void): void {
    const { minimo, maximo } = block.blocks as Record<string, LiteralNode<DisChordNodeType> | undefined>;

    if (minimo?.type === TokenType.LITERAL && maximo?.type === TokenType.LITERAL && Number(minimo.value) > Number(maximo.value)) {
        fail(`'minimo' no puede ser mayor que 'maximo'.`, minimo);
    }
}
