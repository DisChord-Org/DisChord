# Subparsers por construcción

`getChordSubParserByToken(tipo)` busca el subparser cuyo `triggerToken` coincide. Los principales están en `src/chord/Parser/Grammar/`:

| Grupo | Subparsers |
| --- | --- |
| Sentencias (`StatementParser/`) | `VariableParser` (`var`), `ConditionParser` (`si`, `ademas`, `sino`), `LoopParser` (`para`), `FunctionParser`, `ClassParser`, `PropertyParser`, `TryParser`, `CatchParser`, `ReturnParser`, `ExportParser`, `ImportParser`, `ExitParser`, `PassParser` |
| Expresiones (`Expressions/`), de menor a mayor precedencia | `ExpressionParser` → `AssignmentParser` (`es`) → `LogicalParser` (`y`, `o`) → `ComparisionParser` → `AditiveParser` (`mas`, `menos`) → `ArithmeticParser` → `UnaryParser` (`no`, `tipo`) → `AccessParser` → `PrimaryParser` |
| Primarios (`PrimaryParser/`) | `nuevo`, `js`, `esta`, `super`, listas, paréntesis y objetos `{ ... }` |

`StatementParser.ts` es el despachador: gestiona decoradores, el constructor dentro de una clase y, si nadie reclama la sentencia, delega en `ExpressionParser`.
