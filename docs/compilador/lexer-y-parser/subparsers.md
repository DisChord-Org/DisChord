# Subparsers por construcción

`getChordSubParserByToken(tipo)` consulta el índice de `SubParsers` por `triggerToken` (`byTriggerToken` en `src/chord/DelegateRegistry.ts`, construido una vez) y pide su instancia al registro. Los principales están en `src/chord/Parser/Grammar/`:

| Grupo | Subparsers |
| --- | --- |
| Sentencias (`StatementParser/`) | `VariableParser` (`var`), `ConditionParser` (`si`, `ademas`, `sino`), `LoopParser` (`para`), `FunctionParser`, `ClassParser`, `PropertyParser`, `TryParser`, `CatchParser`, `ReturnParser`, `ExportParser`, `ImportParser`, `ExitParser`, `PassParser` |
| Expresiones (`Expressions/`), de menor a mayor precedencia | `ExpressionParser` → `AssignmentParser` (`es`) → `LogicalParser` (`y`, `o`) → `NotParser` (`no` inicial) → `ComparisionParser` → `AditiveParser` (`mas`, `menos`) → `ArithmeticParser` → `UnaryParser` (`no`, `tipo`, `menos`) → `AccessParser` → `PrimaryParser` |
| Primarios (`PrimaryParser/`) | `nuevo`, `js`, `esta`, `super`, listas, paréntesis y objetos `{ ... }` |

`StatementParser.ts` es el despachador: gestiona decoradores, el constructor dentro de una clase y, si nadie reclama la sentencia, delega en `ExpressionParser`.
