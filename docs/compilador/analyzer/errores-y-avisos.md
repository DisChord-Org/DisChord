# Errores y avisos

- `DisChordError` (`src/errors/DisChordError.ts`) con `phase: ErrorLevel.Analysis`; las reglas lo lanzan con `fail()`. `ChordError` lo usa la tabla de símbolos.
- `errors/types.ts` define `ErrorLevel` y `Diagnostic` (`severity` `'error'` o `'warning'`, `file`, `line`, `column`).
- Los avisos no paran la compilación. Ejemplo: `MissingIntentsCheck` (`src/dischord/Analyzer/intents/`) avisa de intenciones que faltan y nunca lanza.
