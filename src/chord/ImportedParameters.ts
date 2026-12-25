import { Token, TokenType, ImportedParameter } from "./model/types";
import { AnyDataType } from "./model/DataType";

/**
 * Reads the parameter list of a `funcion` from the tokens of another file, following the grammar of
 * `FunctionParser` and `TypeAnnotationParser`: commas are optional, and a type is skipped whole, so
 * the names inside it are not taken for parameters.
 */
export class ImportedParameters {
    private constructor (private readonly tokens: Token<string>[], private index: number) {}

    /**
     * @param tokens - The tokens of the module.
     * @param start - Where the `(` of the parameters should be.
     * @returns The parameters, or `undefined` if anything is not what is expected: a list read halfway would put arguments in the wrong order.
     */
    public static read (tokens: Token<string>[], start: number): ImportedParameter[] | undefined {
        return new ImportedParameters(tokens, start).list();
    }

    private list (): ImportedParameter[] | undefined {
        if (!this.match(TokenType.L_PAREN)) return undefined;

        const params: ImportedParameter[] = [];

        while (!this.match(TokenType.R_PAREN)) {
            const name = this.tokens[this.index++];
            if (name?.type !== TokenType.IDENTIFICADOR) return undefined;

            let optional = true;

            if (this.match(TokenType.TIPO)) {
                const admitsUndefined = this.type();
                if (admitsUndefined === undefined) return undefined;

                optional = admitsUndefined;
            }

            params.push({ name: name.value, optional });
            this.match(TokenType.COMA);
        }

        return params;
    }

    /** Skips a union. Answers whether it admits `indefinido`, or `undefined` if it is not a type. */
    private type (): boolean | undefined {
        let admits = false;

        do {
            const token = this.tokens[this.index];

            if (this.match(TokenType.L_PAREN)) {
                const grouped = this.type();
                if (grouped === undefined || !this.match(TokenType.R_PAREN)) return undefined;

                admits ||= grouped;
            } else if (token?.type === TokenType.L_SQUARE) {
                if (!this.skipTuple()) return undefined;
            } else if (token?.type === TokenType.IDENTIFICADOR || token?.type === TokenType.Indefinido) {
                this.index++;
                admits ||= token.type === TokenType.Indefinido || token.value.toLowerCase() === AnyDataType.typeName;
            } else return undefined;

            // an array of a member that admits `indefinido` does not admit it
            while (this.tokens[this.index]?.type === TokenType.L_SQUARE && this.tokens[this.index + 1]?.type === TokenType.R_SQUARE) {
                this.index += 2;
                admits = false;
            }
        } while (this.match(TokenType.PIPE));

        return admits;
    }

    private skipTuple (): boolean {
        let depth = 0;

        do {
            const token = this.tokens[this.index++];
            if (token === undefined) return false;

            if (token.type === TokenType.L_SQUARE) depth++;
            else if (token.type === TokenType.R_SQUARE) depth--;
        } while (depth > 0);

        return true;
    }

    private match (type: string): boolean {
        if (this.tokens[this.index]?.type !== type) return false;

        this.index++;
        return true;
    }
}
