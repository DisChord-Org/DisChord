# Inferidores de tipos

- `TypeInferrer.ts` despacha `infer(node)` al `SubInferrer` registrado para el tipo de nodo. Cada inferidor se crea una vez y no guarda estado.
- Hay uno por forma de nodo: `LiteralInferrer`, `IdentifierInferrer`, `BinaryExpressionInferrer`, `ListInferrer`, `CallInferrer`, `AccessInferrer`, `NewInferrer`, `BDOInferrer`, `ThisInferrer`, `IndexInferrer`, `ExpressionInferrer`, `UnaryInferrer`, `NoUnaryInferrer`.
- No hay caché por nodo: el tipo de un símbolo cambia entre pasadas.
- Un dialecto extiende `TypeInferrer` y sobrescribe el getter `subInferrers`.
