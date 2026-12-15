# Diagnósticos

`Diagnostic` (`src/errors/types.ts`) es `{ file?, phase, severity: 'error' | 'warning', message, line?, column? }`.

- Los errores del compilador son `BaseChordError` (`src/errors/BaseChordError.ts`): llevan `location` y el `file` que se compilaba.
- En texto, `format()` imprime una cabecera `TIPO FASE Error [línea:columna]`, el mensaje, la línea de código y un `^` bajo la columna.
- Un fallo ajeno al compilador (ruta, lectura, bug) se convierte en un diagnóstico con `phase: 'Interno'`.
- Con `--json` la salida es `{ "ok": boolean, "diagnostics": [...] }`; `ok` es `false` solo si hay algún error. Con `--emit` se añaden `schema` (versión 1), `emit`, `file` y `tokens` o el árbol.
