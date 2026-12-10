import { DisChordNode, DisChordNodeType, DisChordTokenType, StartBotNode } from "../../../types";
import { TokenTypeUnion } from "../../../../chord/model/types";
import { SubParser } from "../../../../chord/Parser/SubParser";

/**
 * Handles the initial bot declaration.
 * Processes the 'encender bot' (turn on bot) statement and captures its configuration.
 */
export default class ClientParser extends SubParser<DisChordNodeType, DisChordNode> {
    /** To identify when this parser should be used */
    static triggerToken: DisChordNodeType | undefined = DisChordTokenType.Encender;

    /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    static keywords: TokenTypeUnion<DisChordNodeType>[] = [ DisChordTokenType.Encender, DisChordTokenType.Bot ];

    /**
     * Starts the client declaration analysis.
     * Expected structure: `encender bot { ... }` or `encender bot <expression>`
     * @returns {StartBotNode} An AST node containing the configuration required to initialize the bot.
     * @throws {ChordError} If the identifier 'bot' does not immediately follow the 'encender' keyword.
     */
    parse (): StartBotNode {
        const start = this.constructStart();
        this.consume(DisChordTokenType.Encender);

        this.consume(DisChordTokenType.Bot);

        const configBody = this.parseBDO();
    
        return this.createNode<StartBotNode>({
            type: DisChordTokenType.ENCENDER_BOT,
            object: configBody
        }, start);
    }
}