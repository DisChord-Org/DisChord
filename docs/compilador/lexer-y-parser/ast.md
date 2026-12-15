# AST

- `model/types.ts` reexporta tokens, operadores, tipos de símbolos, declaraciones y nodos.
- `model/nodes/base.ts`: `BaseNode<T>` con `type` y `location`.
- `model/nodes/union.ts`: `ASTNode<T, N>`, la unión de todos los nodos.
- `nodes/statements.ts`, `declarations.ts` y `expressions.ts`: las interfaces concretas. El nodo BDO es `ODBNode` con `mode`, `blocks` (propiedades por clave) y `body` (sentencias).

Los nodos se crean con `Parser.createNode(datos, inicio)`, que fija `location` en el primer token de la construcción.
