import { ContainerDeclarationNode, DisChordDeclarationKind, DisChordTokenType } from "../../../types";
import ComponentDeclarationParser from "./ComponentDeclarationParser";

/** Parses a container of the components v2: `contenedor <Nombre> { color? spoiler? bloques [ ... ] }`. */
export default class ContainerDeclarationParser extends ComponentDeclarationParser<ContainerDeclarationNode> {
    protected readonly nodeType = DisChordTokenType.CREAR_CONTENEDOR;
    protected readonly declarationKind = DisChordDeclarationKind.Container;
    protected readonly missingNameMessage = "Se debe especificar el nombre del contenedor";
}
