import { DisChordDeclarationKind, DisChordTokenType, ModalDeclarationNode } from "../../../types";
import ComponentDeclarationParser from "./ComponentDeclarationParser";

/** Parses a form: `modal <Nombre> { titulo "..." campos { ... } }`; without an `id` it takes it from the name. */
export default class ModalDeclarationParser extends ComponentDeclarationParser<ModalDeclarationNode> {
    protected readonly nodeType = DisChordTokenType.CREAR_MODAL;
    protected readonly declarationKind = DisChordDeclarationKind.Modal;
    protected readonly missingNameMessage = "Se debe especificar el nombre del modal";
    protected override readonly defaultsId = true;
}
