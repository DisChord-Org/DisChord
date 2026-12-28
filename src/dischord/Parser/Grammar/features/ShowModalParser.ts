import { SubParser } from "../../../../chord/Parser/SubParser";
import { ExpressionParser } from "../../../../chord/Parser/Grammar/Expressions/ExpressionParser";
import { TokenType, TokenTypeUnion } from "../../../../chord/model/types";
import { DisChordNode, DisChordNodeType, DisChordTokenType, ShowModalNode } from "../../../types";

/** Parses `mostrar modal <Nombre>`: opens a form to whoever caused the interaction. Neither word is reserved. */
export default class ShowModalParser extends SubParser<DisChordNodeType, DisChordNode> {
    /** Recognized by its words, not by a reserved token. */
    static triggerToken: DisChordNodeType | undefined = undefined;

    static keywords: TokenTypeUnion<DisChordNodeType>[] = [];

    parse (): ShowModalNode {
        const start = this.consume(TokenType.IDENTIFICADOR);
        this.consume(TokenType.IDENTIFICADOR);

        const modal = this.parent.get(ExpressionParser).parse();

        return this.createNode<ShowModalNode>({ type: DisChordTokenType.MOSTRAR_MODAL, modal }, start);
    }
}
