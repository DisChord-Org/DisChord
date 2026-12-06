import { ActionNode, DisChordNode, DisChordNodeType, DisChordODBNode, DisChordTokenType } from "../../../types";
import { ODBMode, TokenType, TokenTypeUnion } from "../../../../chord/model/types";
import { SubParser } from "../../../../chord/Parser/SubParser";
import { BDOParser } from "../../../../chord/Parser/Grammar/BDOParser";
import { Parser } from "../../../../chord/Parser/Parser";
import { DiscordActions } from "../../../tables/actions";

/**
 * The Action Parser.
 * Parses every Discord action block, `<verbo> <objeto> { ... }` (`crear canal`, `banear miembro`...),
 * into a single `ActionNode`, whose `action` names the row of `DiscordActions` it is.
 *
 * None of the words is reserved: `crear`, `borrar`, `canal`, `usuario`... keep working as ordinary
 * identifiers (a method called `borrar`, the `canal` of a command...). The block is recognized by
 * its shape alone — `<verbo> <objeto> {` — through the table of actions
 * `DisChordParser.parseCustomStatement` dispatches from, so it needs no `triggerToken` nor
 * registered keywords.
 */
export default class ActionParser extends SubParser<DisChordNodeType, DisChordNode> {
    /** Recognized by shape, not by a reserved token. */
    static triggerToken: DisChordNodeType | undefined;

    /**
     * Collection of reserved keywords this specific sub-parser registers (none: see the class).
     */
    static keywords: TokenTypeUnion<DisChordNodeType>[] = [];

    /**
     * @param parent - The main Parser context for token expression handling
     */
    constructor (protected parent: Parser<DisChordNodeType, DisChordNode>) {
        super(parent);
    }

    /**
     * Parses an action block. Only reached for a verb and an object that name a row of the table.
     * Expected structure: `<verbo> <objeto> {...}`
     * @returns {ActionNode} The AST node representing the action.
     */
    parse (): ActionNode {
        const verb = this.consume(TokenType.IDENTIFICADOR);
        const objectWord = this.consume(TokenType.IDENTIFICADOR);

        const object = this.parent.get(BDOParser).setMode(ODBMode.Simple).parse() as DisChordODBNode;

        return this.createNode<ActionNode>({
            type: DisChordTokenType.ACCION,
            action: DiscordActions.find(verb.value, objectWord.value)!,
            object
        }, verb);
    }
}
