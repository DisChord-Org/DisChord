# Tokens

`src/chord/model/tokens.ts` define:

- `TokenType`: todos los tipos (palabras reservadas como `Var`, `Funcion`, `Clase`, `Si`, `Intentar`, operadores, delimitadores, `IDENTIFICADOR`, `TEXTO`, `NUMERO`, `BOOLEANO`, `EOF`...).
- `Decorator`: `@asincrono`, `@BDOI`, `@fijar`. El lexer tokeniza cualquier `@palabra`; solo estos tienen significado.
- `NamedTextLiteral`, `SyntaxFunction` (`rango`) y `PrimitiveType` (`texto`, `numero`, `booleano`, `bdo`, `indefinido`).
