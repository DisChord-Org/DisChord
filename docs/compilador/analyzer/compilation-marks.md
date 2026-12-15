# CompilationMarks: el canal analizador → generador

Cada decisión es un `NodeMarks` indexado por nodo: el analizador escribe con `set` y el generador lee con `get`/`has`.

| Marca | Qué guarda |
| --- | --- |
| `awaited` | Llamadas que llevan `await`. |
| `members` | Nombre JavaScript con el que se emite un acceso a miembro. |
| `superFallbacks` | Nombres que se prueban con `super` cuando el padre viene de otro fichero. |
| `memberHelpers` | Lectura de propiedad a través de un helper. |
| `callees` | Función o helper al que se llama. |
| `statics` | JavaScript de un acceso estático a la librería base (`Mates.PI` → `Math.PI`). |
| `dispatches` | Llamadas sobre receptor desconocido emitidas de otra forma. |
| `booleans` | Expresiones booleanas dentro de un texto interpolado. |

Los leen `CallVisitor`, `AccessVisitor` y `ExpressionVisitor`.
