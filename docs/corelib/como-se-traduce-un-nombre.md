# Cómo se traduce un nombre

La clave del miembro es el nombre en español y `transpile` es el JavaScript: `Lista.tiene` → `includes`, pero `Mapa.tiene` → `has`; `Texto.mayusculas` → `toUpperCase`. `Lista.insertar` y `Lista.eliminar` son dos nombres del mismo `splice`, así que `spanishNamesFor` devuelve una lista.

- `CoreLibUtils.resolveInstanceMember` busca por la clase del tipo cuando se conoce. Sin tipo (o `cualquiera`) busca el nombre en todas las clases en orden de declaración y excluye las `typedOnly`.
- Un nombre nativo de JavaScript (`toUpperCase` sobre un texto) no es válido: `ValidateKnownMembersRule` sugiere `js(...)`.
