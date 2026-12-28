import { LiteralNode, Location, TokenType } from "../../../../chord/model/types";
import { customIdOf } from "../../../customIdOf";
import { DisChordNodeType, DisChordODBNode } from "../../../types";

/** Gives a block that writes no `id` the one of its name, located where the declaration starts. */
export function defaultCustomId (body: DisChordODBNode, name: string, at: { location: Location }): void {
    if (Object.prototype.hasOwnProperty.call(body.blocks, 'id')) return;

    const id = customIdOf(name);
    body.blocks['id'] = { type: TokenType.LITERAL, value: id, raw: id, location: at.location } as LiteralNode<DisChordNodeType>;
}
