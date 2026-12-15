# Cómo se decide el import

1. `RequiresRuntimeHelpersRule` recorre el AST y detecta los helpers usados (`para` sobre algo que no es `rango`, despachos, miembros con helper). Importa solo los usados, ordenados.
2. `RequiresConsoleRuntimeRule` detecta `consola.imprimir` y añade el módulo de consola, sin nombres.
3. Ambas llaman a `SharedModuleImporter.insert(nodes, module, identifiers)`, que inserta al principio del AST un `ImportNode` sintético con la ruta relativa y registra el contenido en `context.extraFiles`.
4. `ImportVisitor` lo convierte en `import { a, b } from './lib/x.js'` o `import './lib/x.js'`.
5. `CompileCommand` reune los `extraFiles` de todos los ficheros y los escribe una vez en `dist/`.

