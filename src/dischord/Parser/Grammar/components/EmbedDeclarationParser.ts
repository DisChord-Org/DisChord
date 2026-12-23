import { EmbedDeclarationNode, DisChordDeclarationKind, DisChordTokenType } from "../../../types";
import ComponentDeclarationParser from "./ComponentDeclarationParser";

/** Parses an embed value: `embed <Nombre> { titulo "..." }`. */
export default class EmbedDeclarationParser extends ComponentDeclarationParser<EmbedDeclarationNode> {
    protected readonly nodeType = DisChordTokenType.CREAR_EMBED;
    protected readonly declarationKind = DisChordDeclarationKind.Embed;
    protected readonly missingNameMessage = "Se debe especificar el nombre del embed";
}
