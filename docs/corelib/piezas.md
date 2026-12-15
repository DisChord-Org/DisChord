# Piezas

- `corelib.data.ts`: la tabla completa, con `classes` (una entrada por clase) y `functions` (funciones libres; hoy solo `esperar`).
- `classes/`: una tabla por clase (`textoClass` en `Texto.ts`, `listaClass` en `Lista.ts`...). `ClassesEnum.ts` da el nombre de cada una.
- `corelib.types.ts`: `CoreLibClass`, `CoreLibMember`, `CoreLibParameter` y `ResolvedMember`.
- `CoreLibMembers.ts`: las funciones que construyen cada miembro.
- `CoreLibClasses.ts` y `CoreLibUtils.ts`: búsquedas por nombre sobre la tabla.
- `CoreLibDispatch.ts` y `runtime/runtimeHelpers.ts`: el despacho en tiempo de ejecución.
- `CoreLibCatalog.ts`: la vista de la tabla que usa un editor (descripciones de clases, métodos y funciones).
