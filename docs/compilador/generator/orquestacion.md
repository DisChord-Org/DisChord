# Orquestación

- `Generator.SubGenerators` lista las clases de visitor; cada una declara `static triggerToken`, el `TokenType` que traduce. `byTriggerToken` (`src/chord/DelegateRegistry.ts`) las indexa por ese token una sola vez.
- `visit(node)` resuelve el visitor con `visitorFor(node)`: una consulta al índice, sin recorrer la lista; si no hay ninguno lanza un `ChordError`.
- `visitStatement(node)` es la entrada para nodos en posición de sentencia. Envuelve la salida en paréntesis solo si el visitor responde `true` a `needsStatementParens` (`BDOVisitor`, porque `{ a: 1 }` en sentencia se leería como bloque).
- `generate()` visita cada nodo de nivel superior, añade `;` y une las líneas.
- Un dialecto (`DisChordGenerator`) sobrescribe `visitorFor` para responder a sus tipos de nodo y delega en el de chord para el resto; el despacho y la decisión de paréntesis son el mismo para las dos capas.

