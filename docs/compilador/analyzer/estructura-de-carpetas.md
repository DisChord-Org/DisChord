# Estructura de carpetas

- `Analyzer.ts`: el motor genérico. Tiene la lista estática `Rules` y las ejecuta en orden.
- `AnalysisRule.ts`: la clase base de toda regla.
- `rules/`: las reglas de la lista `Rules`, una comprobación por fichero.
- `inferrers/`: la inferencia de tipos (`TypeInferrer.ts`, `SubInferrer.ts` y un inferidor por forma de nodo).
- `utils/`: lógica compartida por varias reglas: `OpenReceiver`, `BDOValidator`, `UserMemberResolver`, `CallTargetResolver`, `DeclaredNames`, `SharedModuleImporter`.
- `words/`: las listas de palabras de JavaScript, `JsGlobals` y `JsReservedWords`.
