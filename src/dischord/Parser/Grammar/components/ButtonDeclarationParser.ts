import { ButtonDeclarationNode, DisChordDeclarationKind, DisChordTokenType } from "../../../types";
import ComponentDeclarationParser from "./ComponentDeclarationParser";

/** Parses a button value: `boton <Nombre> { etiqueta "..." estilo "..." }`; without an `id` it takes it from the name. */
export default class ButtonDeclarationParser extends ComponentDeclarationParser<ButtonDeclarationNode> {
    protected readonly nodeType = DisChordTokenType.CREAR_BOTON;
    protected readonly declarationKind = DisChordDeclarationKind.Button;
    protected readonly missingNameMessage = "Se debe especificar el nombre del botón";
    protected override readonly defaultsId = true;
}
