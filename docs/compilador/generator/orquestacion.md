# Orquestación

- `Generator.SubGenerators` lista las clases de visitor; cada una declara `static triggerToken`, el `TokenType` que traduce.
- `visit(node)` busca el visitor cuyo `triggerToken` coincide con `node.type`; si no hay ninguno lanza un `ChordError`.
- `visitStatement(node)` es la entrada para nodos en posición de sentencia. Envuelve la salida en paréntesis solo si el visitor responde `true` a `needsStatementParens` (`BDOVisitor`, porque `{ a: 1 }` en sentencia se leería como bloque).
- `generate()` visita cada nodo de nivel superior, añade `;` y une las líneas.
- Un dialecto (`DisChordGenerator`) sobrescribe `visit` para añadir sus nodos y sigue llamando a `super.visit`.

