# Ejecutable y comandos

`src/index.ts` arranca `src/cli/Program.ts` (Commander); `package.json` publica el ejecutable `dischord` (`bin/dischord.js`). En desarrollo, `corepack pnpm dev` ejecuta `tsx ./src/index.ts`.

- `dischord [entrada]`: compila un `.chord` o un proyecto (por defecto `.`). Es `CompileCommand`.
- `dischord run <archivo.js>`: ejecuta un JavaScript ya compilado (`RunCommand`).
- `dischord corelib [--json]`: muestra palabras reservadas y la librería base (`CorelibCommand`).

| Flag | Qué hace |
| --- | --- |
| `--no-run` | Compila sin ejecutar el bot. Por defecto se ejecuta tras compilar. |
| `--check` | Analiza y genera sin escribir ni ejecutar. Sobre un directorio revisa el proyecto; sobre un archivo, solo ese. |
| `--stdin` | Lee el código de la entrada estándar. Implica `--check`. |
| `--stdin-filepath <ruta>` | El `.chord` al que corresponde el código de `--stdin`. Puede no existir, pero su directorio sí. |
| `--emit <fase>` | Imprime como JSON los `tokens`, el `ast` o los `exports` (nombres exportados con su firma, solo de un `.chord`) de un archivo, sin compilar. Implica `--json` y `--check`. |
| `--json` | Imprime un único documento JSON con diagnósticos y omite los mensajes de progreso. |
| `-o, --out-dir <dir>` | Directorio de salida. Desactiva la limpieza de `dist/`. |
| `-d, --debug <fase>` | Depuración: `lexer`, `parser`, `generator` o `all`. |
| `-D, --depth <n>` | Profundidad de inspección de objetos en la salida (por defecto 1). |

```bash
dischord proyecto/ --no-run
dischord src/index.chord --check --json
cat codigo.chord | dischord --stdin --stdin-filepath src/index.chord --json
dischord src/index.chord --emit ast
```

En `CompileCommand`:

- Con `--check` o `--stdin` no se escribe nada, y un fallo de compilación tampoco escribe `dist/`.
- Los ficheros de `src/` se compilan a `dist/` con la misma estructura. Si la entrada es un directorio, `run` ejecuta `dist/index.js`.
- Tras una compilación completa se borran de `dist/` los `.js` cuyo fuente ya no existe.
- Los avisos de intenciones no detienen la compilación: van a stderr como `AVISO [ruta:línea:columna]`, o al JSON con `severity: "warning"`.
