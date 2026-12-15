# Tabla de símbolos y tipos

- `model/SymbolsTable.ts`: pila de scopes (`enterScope`, `exitScope`), `register`, `lookup`, `lookupAll`, `setDataType`. Registrar un nombre ya existente en el scope lanza `ChordError`. Guarda también `classes` (`ClassRegistry`) y `marks`.
- Un símbolo tiene `kind`, `dataType` y `metadata` (`isAsync`, `isStatic`, `annotated`). Solo lo `annotated` (escrito con `tipo`) se comprueba al reasignarlo.
- `model/dataTypes/`: `PrimitiveDataType`, `AnyDataType` (`cualquiera`), `VoidDataType`, `ClassDataType`, `UserClassDataType`, `UnionDataType`, `ArrayDataType` y `TupleDataType`. `isAssignableFrom` es estructural y `format()` da el texto que ve el usuario.
- `CompilationContext` es el estado compartido de un fichero: tabla de símbolos, `extraFiles`, `coreLib`, `coreLibDispatch` e `inferrer`.
