# Lexer y Parser

El paso de texto a AST tiene dos fases en `src/chord/`: el **Lexer** convierte el código en una lista plana de tokens y el **Parser** la consume y construye el árbol. `FileCompiler` las encadena con `new Lexer(context).tokenize()` y `new DisChordParser(tokens, context).parse()`; `DisChordParser` (`src/dischord/Parser/Parser.ts`) extiende el `Parser` base y añade la gramática de bots.

- [Lexer](lexer.md): Cómo el lexer convierte el código fuente en una lista plana de tokens.
- [Tokens](tokens.md): Los tipos de token, los decoradores y los tipos primitivos que define el modelo.
- [Parser](parser.md): El orquestador del parser, el registro de inyección y las utilidades del flujo de tokens.
- [Subparsers por construcción](subparsers.md): Qué subparser atiende cada construcción y cómo se reparten sentencias y expresiones.
- [BDO y BDOParser](bdo.md): La gramática de los bloques BDO `{ ... }`, sus dos modos y las reglas de propiedades.
- [Errores de parseo](errores-de-parseo.md): Cómo se lanzan y formulan los errores de sintaxis durante el parseo.
- [AST](ast.md): Los nodos del árbol sintáctico y cómo se crean con `createNode`.
