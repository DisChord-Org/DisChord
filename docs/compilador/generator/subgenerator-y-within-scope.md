# SubGenerator y withinScope

`SubGenerator` aporta a todos los visitors:

- `visit(node)`: abstracto, devuelve el JavaScript.
- `needsStatementParens(node)`: `false` por defecto.
- `renderBlock(nodes)`: las sentencias de un bloque, una por línea, con sangría de 4 espacios y `;`.
- `withinScope(node, render)`: reabre el scope que el Analyzer asoció al nodo, ejecuta `render` y lo cierra en un `finally`.
- `parenthesizeAwait(code)`: envuelve en paréntesis una expresión que empieza por ` await  `.

La capa de Discord añade sus propias utilidades compartidas en `src/dischord/Generator/visitors/VisitorHelpers.ts`.

