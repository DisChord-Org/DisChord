# Reglas más importantes

| Regla | Qué hace |
| --- | --- |
| `BindImportsRule`, `BindDeclarationsRule` | Enlazan nombres; `BindDeclarationsRule` usa `SymbolTable.registerScopeOwner` para dar scope propio a clases y funciones. |
| `ValidateKnownNamesRule` | Rechaza un nombre sin declarar y sugiere uno parecido. Es válido un símbolo, un global de `JsGlobals`, una función o clase de la librería base, o la variable de un `para`. |
| `ValidateDeclarationNamesRule` | Rechaza declarar palabras reservadas de JavaScript (`JsReservedWords`) o nombres de la librería base (`Mapa`, `Mates`). |
| `ValidateStatementPlacementRule` | `salir` fuera de un bucle, `devolver` fuera de una función, `exportar` fuera del nivel superior. |
| `ValidateConditionAssignmentsRule` | Rechaza `si (x es 5)`: la comparación es `igual`. |
| `ResolveAwaitedCallsRule` | Decide qué llamadas llevan `await` y rechaza llamar a una asíncrona desde una función que no lo es. |
| `ResolveDispatchedCallsRule` | Decide cómo se emite una llamada sobre un receptor de tipo unión o desconocido: método directo o helper de tiempo de ejecución. |
| `ResolveMemberAccessesRule` | Decide el nombre JavaScript de cada acceso a miembro (`marks.members`) y los accesos estáticos (`marks.statics`). |
| `ValidateKnownMembersRule` | Rechaza un miembro que una clase cerrada de la librería base no tiene. |
| `ValidateCallArgumentsRule`, `ValidateReturnTypesRule` | Solo comprueban funciones que declaran tipos. |

`utils/OpenReceiver.ts` decide si un receptor es **abierto**, es decir, si su tipo no se conoce al compilar (sin tipo, `cualquiera`, o una unión con miembros desconocidos). En un receptor abierto, la llamada o lectura se resuelve al ejecutar y el miembro propio del objeto gana al nombre de JavaScript. `utils/BDOValidator.ts` valida un BDO contra un `BDOSchema`; la capa DisChord lo usa para todos sus bloques.
