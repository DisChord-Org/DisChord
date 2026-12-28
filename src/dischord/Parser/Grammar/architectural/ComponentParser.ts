import { ComponentKinds, ComponentNode, DisChordDeclarationKind, DisChordNode, DisChordNodeType, DisChordTokenType } from "../../../types";
import { SubParser } from "../../../../chord/Parser/SubParser";
import { ODBMode, TokenType, TokenTypeUnion } from "../../../../chord/model/types";
import { defaultCustomId } from "../utils/defaultCustomId";

/**
 * Parses `componente <boton|menu|modal> <Nombre> { id? filtro? <code> }`: the handler of a button, a menu or a modal that keeps
 * working after the bot restarts, one per file of `src/componentes/`.
 */
export default class ComponentParser extends SubParser<DisChordNodeType, DisChordNode> {
    /** Recognized by its word (see `DisChordParser`), not by a reserved token. */
    static triggerToken: DisChordNodeType | undefined = undefined;

    /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    static keywords: TokenTypeUnion<DisChordNodeType>[] = [];

    parse (): ComponentNode {
        const start = this.constructStart();
        this.parent.requireTopLevel('componente');
        this.consume(TokenType.IDENTIFICADOR);

        const message = `Después de 'componente' va 'boton', 'menu' o 'modal': nuevo componente boton AbrirTicket { ... }`;
        const kindToken = this.consume([ TokenType.IDENTIFICADOR, DisChordTokenType.Boton ], message);
        const kind = ComponentKinds.find(known => known === kindToken.value);
        if (!kind) this.fail(message, kindToken);

        const name = this.declare(DisChordDeclarationKind.Component, this.consume(TokenType.IDENTIFICADOR, 'Se debe especificar el nombre del componente'));

        const body = this.within(name, () => this.parseBDO(ODBMode.Intelligent));
        defaultCustomId(body, name, start);

        return this.createNode<ComponentNode>({
            type: DisChordTokenType.CREAR_COMPONENTE,
            kind,
            name,
            body
        }, start);
    }
}
