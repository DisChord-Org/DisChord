# BDO y BDOParser

Un BDO es un `{ ... }` con propiedades `clave valor` y, opcionalmente, código después. Lo lee `Grammar/BDOParser.ts` (`BDOParser.parse`):

- Las propiedades van una tras otra, separadas por saltos de línea.
- Al primer elemento que es código se exige una línea en blanco antes (si hubo propiedades) y el resto se parsea como sentencias.
- Una propiedad termina en su salto de línea, salvo que la línea acabe en operador, coma o punto, o haya un corchete abierto.
- Una clave repetida es error.

Hay dos modos, `ODBMode.Simple` e `Intelligent`. El resultado es inteligente si se pidió así (`@BDOI` delante de `{`) o si tiene código. `Parser.parseBDO(mode)` es la entrada que usan los subparsers, entre ellos `CommandParser`, `ClientParser`, `MessageParser`, `ActionParser`, `CollectorParser`, `ComponentDeclarationParser` (base de los de `embed` y `boton`).
