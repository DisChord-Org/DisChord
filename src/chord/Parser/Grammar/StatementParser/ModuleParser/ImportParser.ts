import { SubParser } from "../../../SubParser";
import { BaseNode, DeclarationKind, ImportNode, Token, TokenType, TokenTypeUnion } from "../../../../model/types";
import { TokenStream } from "../../../utils/TokenStream";

/*
importar { foo, bar } desde "./module.chord"
importar { enviar como publicar } desde "lib:internet" // con otro nombre; el original puede ser una palabra reservada
importar foo desde "./module.chord"
importar "./module.chord" // solo efectos secundarios

importar { ent } desde "lib:ent" // importar desde la carpeta lib
importar ent // atajo de: importar ent desde "lib:ent"

importar { existsSync } desde "node:fs" // un módulo de Node
*/

export class ImportParser<T extends string, N extends BaseNode<T>> extends SubParser<T, N> {
    /** To identify when this parser should be used */
    static triggerToken: TokenType | undefined = TokenType.Importar;

    /**
     * Collection of reserved keywords this specific sub-parser registers
     */
    static keywords: TokenTypeUnion<string>[] = [ TokenType.Importar, TokenType.Desde ];

    public parse(): ImportNode<T> {
        const keyword = this.consume(TokenType.Importar);

        const identificators: string[] = [];
        const originals: Record<string, string> = {};
        const isDestructured = this.match(TokenType.L_BRACE);

        if (isDestructured) {
            this.parseDelimited(TokenType.R_BRACE, () => {
                const { local, original } = this.parseSpecifier();

                identificators.push(local);
                if (original !== undefined) originals[local] = original;
            }, true);
            this.consume(TokenType.R_BRACE);
        } else {
            identificators.push(this.declare(DeclarationKind.Import, this.consume(TokenType.IDENTIFICADOR, "Se esperaba un nombre tras 'importar'")));
        }

        let path: string;

        if (!isDestructured && this.peek().type !== TokenType.Desde) {
            path = `lib:${identificators[0]}`;
        } else {
            this.consume(TokenType.Desde, "Falta la palabra clave 'desde'");
            path = this.consume(TokenType.TEXTO, "Se requiere la ruta del módulo").value;
        }

        return this.createNode<ImportNode<T>>({
            type: TokenType.Importar,
            identificators,
            path,
            isDestructured,
            ...(Object.keys(originals).length > 0 && { originals })
        }, keyword);
    }

    /**
     * Parses one name between the braces: `nombre` or `nombre como alias`. `como` is not a reserved word, it
     * only means that here. A reserved word can be imported, since the module chose its name, but only
     * under an alias: by itself it could not be written again.
     * @returns The name the file uses and, with `como`, the one the module exports.
     */
    private parseSpecifier (): { local: string; original?: string } {
        const next = this.peek();
        const isKeyword = TokenStream.isKeywordWord(next);
        const name: Token<T> = this.consume(isKeyword ? next.type : TokenType.IDENTIFICADOR, "Se esperaba un nombre para importar");

        if (this.peek().type !== TokenType.IDENTIFICADOR || this.peek().value !== 'como') {
            if (isKeyword) this.fail(`'${name.value}' es una palabra reservada: impórtala con otro nombre, como en { ${name.value} como otroNombre }`, name);

            return { local: this.declare(DeclarationKind.Import, name) };
        }

        this.consume(TokenType.IDENTIFICADOR);
        const alias = this.consume(TokenType.IDENTIFICADOR, "Se esperaba un nombre tras 'como'");

        return { local: this.declare(DeclarationKind.Import, alias), original: name.value };
    }
}