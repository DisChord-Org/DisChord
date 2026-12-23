# Qué es una regla

`AnalysisRule<T, N>` sigue el mismo patrón que `SubParser` y `SubGenerator`: una clase por comprobación.

- Se construye con el `CompilationContext`.
- Implementa `check(nodes)`, que recibe el AST del fichero. Puede modificarlo (lowering) y escribir ficheros extra con `this.context.extraFiles`.
- `fail(mensaje, lugar)` lanza un `DisChordError` con `phase: ErrorLevel.Analysis`.
- Ayudas de recorrido: `walk`, `walkScoped` (entra y sale de los scopes de la tabla de símbolos) y `some` (si algún nodo cumple una condición).
- Ayudas de tipos: `inferrer`, `createBDOValidator()`, `checkArgument()` e `isHeldByAnnotated()`.
