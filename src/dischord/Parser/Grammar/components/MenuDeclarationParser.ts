import { DisChordDeclarationKind, DisChordTokenType, MenuDeclarationNode } from "../../../types";
import ComponentDeclarationParser from "./ComponentDeclarationParser";

/** Parses a selection menu: `menu <Nombre> { opciones [ ... ] }`; without an `id` it takes it from the name. */
export default class MenuDeclarationParser extends ComponentDeclarationParser<MenuDeclarationNode> {
    protected readonly nodeType = DisChordTokenType.CREAR_MENU;
    protected readonly declarationKind = DisChordDeclarationKind.Menu;
    protected readonly missingNameMessage = "Se debe especificar el nombre del menú";
    protected override readonly defaultsId = true;
}
