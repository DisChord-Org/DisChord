# Visión general

DisChord es un transpilador experimental: un lenguaje con sintaxis en español que compila a JavaScript (módulos ES), con tipos estáticos opcionales (`tipo` y `->`) comprobados antes de generar código. Encima lleva una capa para bots de Discord que se traduce a [Seyfert](https://github.com/tiramisulabs/seyfert).

## Las dos capas

- **`chord`**: el lenguaje base, en `src/chord/`. No importa nada de `src/dischord/` y sirve para cualquier programa.
- **`dischord`**: la capa de Discord, en `src/dischord/`. `DisChordParser`, `DisChordAnalyzer` y `DisChordGenerator` extienden las clases base de `src/chord/` y añaden sus reglas, tablas de acciones y vocabulario.

La capa de Discord depende de la base, nunca al revés.

## Recorrido de un fichero .chord

`src/cli/commands/FileCompiler.ts` coordina las fases sobre cada fichero:

1. **Lexer** (`src/chord/Lexer/Lexer.ts`): convierte el texto en tokens.
2. **Parser** (`DisChordParser`, que extiende `src/chord/Parser/Parser.ts`): construye el AST con la gramática de `chord` más la de `dischord`.
3. **Analyzer** (`DisChordAnalyzer`, que extiende `src/chord/Analyzer/Analyzer.ts`): ejecuta reglas sobre el AST, resuelve declaraciones, tipos y miembros, y comprueba errores antes de generar nada.
4. **Generator** (`DisChordGenerator`): recorre el AST validado y produce el JavaScript.
5. **Salida**: `EmitPhase` puede parar tras una fase (`--emit tokens|ast`). En una compilación normal el resultado va a `dist/` y, salvo `--no-run`, se ejecuta.

Un proyecto se compila entero: si un fichero falla, no se escribe nada en `dist/`.

## Estructura de `src/`

| Carpeta | Contenido |
| --- | --- |
| `src/index.ts` | Punto de entrada: crea el `Program` de la CLI y traduce los errores a código de salida. |
| `src/chord/` | El lenguaje base: `Lexer/`, `Parser/`, `Analyzer/`, `Generator/`, `corelib/` (biblioteca estándar) y `model/` (nodos, tokens, símbolos y tipos). |
| `src/dischord/` | La capa de Discord: `Parser/`, `Analyzer/`, `Generator/`, `tables/` (acciones, esquemas y mapeos a Seyfert), `types/` y `corelib/`. |
| `src/cli/` | `Program.ts` (opciones y comandos con Commander) y `commands/` (`CompileCommand`, `RunCommand`, `CorelibCommand`, `FileCompiler`, `EmitPhase`). |
| `src/errors/` | Errores de `chord` y `dischord` y su formato. |
| `src/utils/` | Sistema de ficheros, rutas POSIX, sugerencias por distancia de edición, lectura de stdin y formateo. |
| `tester/` | La suite de pruebas. Importa de `src/`, nunca al revés. |

## Comandos de desarrollo

- `pnpm test`: ejecuta la suite de `tester/`.
- `pnpm test:update`: regenera las instantáneas.
- `pnpm typecheck`: `tsc --noEmit`.
- `pnpm dev`: ejecuta `src/index.ts` con `tsx`.
