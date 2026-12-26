# Orden de ejecución

`Analyzer.analyze(nodes)` llama a `check` de cada regla en orden; el primer error corta el análisis del fichero. El orden importa:

1. **Imports**: `BindImportsRule` registra los nombres importados.
2. **Variables**: `BindDeclarationsRule` registra clases, funciones, variables y propiedades de todo el fichero, para que las referencias hacia delante funcionen.
3. **Tipos**: `ValidateTypeAnnotationsRule`, luego `ValidateKnownNamesRule` (cada nombre usado existe) y `ResolveVariableTypesRule` (fija el tipo de cada variable).
4. El resto de validaciones y resoluciones, que necesitan los tipos ya fijados: `ResolveNamedArgumentsRule` (pasa a posicionales los argumentos con nombre, así que va antes que la siguiente), `ValidateCallArgumentsRule`, `ValidateKnownMembersRule`, `ResolveMemberAccessesRule`...
5. **Lowering** al final: `RequiresConsoleRuntimeRule` y `RequiresRuntimeHelpersRule` insertan un `ImportNode` sintético si el fichero usa helpers de tiempo de ejecución. `ValidateImportTargetsRule` va antes, porque esos imports apuntan a ficheros de `dist/` sin fuente. Un import `node:X` no tiene fichero: la regla solo comprueba que Node lo traiga, y `ImportVisitor` lo emite tal cual. Lo mismo con un paquete instalado (`desde "paquete"`), salvo que haya un fichero local con ese nombre, que gana (`ImportedModule.isPackage`). `ValidateOptionalInjectedRule` (DisChord) rechaza leer un miembro de un nombre inyectado opcional, como `mensaje` en `mensajeBorrado`, sin haberlo comprobado. `BindImportsRule` guarda además, de cada import, sus miembros (`importedMembers`) y si es JavaScript sin fuente Chord (`isForeign`), en cuyo caso `ResolveAwaitedCallsRule` espera las llamadas que lleguen a él donde el código puede esperar.
