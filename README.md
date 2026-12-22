# DisChord

**Experimental Natural-Syntax Programming Language Transpiler**

DisChord is a programming language that replaces symbolic operators with natural, Spanish word-based keywords, and compiles to standard JavaScript. On top of the base language (`chord`) it has a layer for Discord bots (`dischord`) that translates to [Seyfert](https://github.com/tiramisulabs/seyfert).

[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![Version](https://img.shields.io/badge/Version-1.11.0-green.svg)](package.json)
[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/DisChord-Org/DisChord)

---

## Features

- **Natural operators and logic:** `mas`, `menos`, `por`, `entre`, `y`, `o`, `no`, `igual`, `mayor`, `menor`.
- **Optional static types:** annotate with `tipo` and `->`; the compiler checks them before generating code.
- **Discord bots with almost no boilerplate:** commands, events, messages, buttons, embeds and channels.
- **Files and directories from the language:** `Archivo` (`leer`, `escribir`, `agregar`, `existe`) and `Directorio` (`listar`, `crear`, `existe`), asynchronous and typed, and `Ruta` to build and split paths.
- **Zero-config transpilation** to JavaScript (ES Modules).

---

## Quick Start

Create a project with the `chord` CLI (it needs `pnpm`):

```bash
chord init mi-proyecto
cd mi-proyecto
```

It creates a `package.json` (with `"type": "module"` and Seyfert installed), a `.gitignore` and an empty `src/index.chord`. Put this in it:

```js
var nombre es "Mundo"
var total es 10 mas 5

consola.imprimir("¡Hola " mas nombre mas "!")

si (total mayor 10) {
    consola.imprimir("El total es mayor a 10")
}
```

Compile and run it:

```bash
chord run .
```

This compiles the project to `dist/` and executes `src/index.chord`.

### A bot

Commands and events live in their own folders inside `src/`, one per file. `chord init` does not create them: you add them yourself, or the code editor does it for you.

```
mi-bot/
└── src/
    ├── index.chord     (encender bot)
    ├── comandos/       (one command per file)
    │   └── ping.chord
    └── eventos/        (one event per file)
```

A command or an event has to be in `src/comandos/` or `src/eventos/` (at any depth): Seyfert only loads those folders, and the compiler rejects them anywhere else inside `src/`. The compiler generates the `seyfert.config.mjs` that points Seyfert at them.

`src/index.chord`:

```js
encender bot {
    token "TU_TOKEN_AQUÍ"
    prefijo "!"
    intenciones [ "MensajesDelServidor", "ContenidoDelMensaje" ]
}
```

`src/comandos/ping.chord`:

```js
nuevo comando Ping {
    descripcion "¡Prueba la latencia del bot!"

    enviar mensaje {
        contenido "¡Pong!"
    }
}
```

In a block, the properties go first with no separators, and the code starts after an empty line.

---

## Documentation

The language is taught in the tutorials of the DisChord website.

### Command line at a glance

| Option | What it does |
| :--- | :--- |
| `--no-run` | Compiles without running the resulting bot. |
| `--check` | Runs every phase without writing anything or running the bot. On a file it checks only that file (for the whole project: `--check src`). It also works on files inside subfolders of `src/`: the project root is the nearest `package.json`. |
| `--json` | Prints the diagnostics as a single JSON document. Without `--check` the bot is run afterwards; an editor wants `--check --json`. |
| `--stdin`, `--stdin-filepath <path>` | Compiles the code on standard input as if it were that file. |
| `--emit tokens\|ast` | Prints the tokens or the syntax tree of a file as JSON. |
| `-o, --out-dir <dir>` | Output directory. |
| `-d, --debug <phase>`, `-D, --depth <level>` | Debug output of `lexer`, `parser`, `generator` or `all`, and how deep it is inspected. |
| `run <file.js>` | Runs code that was compiled earlier. |
| `corelib [--json]` | Prints the vocabulary of the language (keywords, classes, blocks, events), for editors. |

Exit codes: `0` ok, `1` the code has errors (or the bot failed), `2` the tool could not do its job.

The `--json` document is `{ "ok", "diagnostics": [ { file, phase, severity, message, line, column } ] }`. `severity` is
`error` or `warning`; `ok` is `true` when there is no `error`, so a warning alone keeps `ok` and the exit code `0`.

A project is compiled all at once: if any file fails, nothing is written to `dist/`.

#### Warnings: missing intents

The compiler warns about what Discord will never send the bot because `intenciones` does not ask for it. It only does so
when the files compiled are the whole bot: exactly one `encender bot`, so not a file checked on its own nor `--stdin`. It
warns about an event without its intent (`mensajeCreado` needs `MensajesDelServidor` or `MensajesDirectos`, `entradaMiembro`
needs `MiembrosDelServidor`...), the text of the messages of `mensajeCreado`/`mensajeEditado` without `ContenidoDelMensaje`,
and the commands run with a prefix other than `/`, which need a message intent (`MensajesDelServidor` or `MensajesDirectos`)
and `ContenidoDelMensaje`. Without `--json` they are printed on stderr as `AVISO [file:line:column] ...` after compiling
and before running the bot. A warning never stops the compilation and the compiler never adds an intent by itself. The
privileged ones (`MiembrosDelServidor`, `EstadosDelServidor`, `ContenidoDelMensaje`) also have to be switched on in the Discord
developer portal.

### What the compiler checks

Besides the types, the compiler rejects before generating code:

- In `encender bot`, any key that is not `prefijo`, `token` or `intenciones` becomes a property of `cliente` (`cliente.<key>` in
  commands and events; the value can be any expression and it can be reassigned). A key that already exists in `cliente`
  (`cache`, `logger`...) is an error, and so is one that looks like a typo of the bot's own (`intencion`).
- A field of a block with a value of a type that can never fit (`embed 5`, `boton "x"`, `color "noexiste"`...).
- A member that does not exist on a core library value (`t.noExiste()` on a `texto`), with a suggestion. A JavaScript member
  written with its JavaScript name is rejected too, and the error gives its name in the language (`toUpperCase` is `mayusculas`,
  `splice` is `insertar` or `eliminar`), or says to use `js("...")` when the language has none (`bold`).
- An argument of the wrong type in a call to a core library member such as `Archivo.leer(5)`, or in a `rango`.
- An assignment where a condition goes (`si (x es 5)`: the comparison is `igual`), and `exportar { x }`, which would be invalid JavaScript.
- A statement that is only a value or an operation with no effect (`var u es 1 2 3`, `x igual 4`), which would run and do nothing.
- A class member used without `esta`, `rango` with the wrong number of arguments or outside a `para`, a call that returns
  nothing used as a value, and a name the generated code already uses in the file.
- A command or an event inside `src/` but outside `src/comandos/` or `src/eventos/` (Seyfert would not load it), a text or a block comment that is
  never closed, a block whose closing `}` is missing at the end of the file, and the JavaScript reserved words used as names.

### Error handling

`intentar { ... } capturar error { ... }` runs the first block and, if something in it fails, the second one. It is a
`try`/`catch`: the calls the compiler awaits on its own (an `@asincrono` function, a Discord action, `enviar mensaje`) are
awaited inside it, so a failed one is caught too.

```js
@asincrono
funcion cargarDatos(url) {
    intentar {
        devolver obtener(url).datos
    } capturar error {
        consola.imprimir("No se pudo cargar: " mas error.mensaje)
    }
}
```

- `capturar` is required after `intentar`, and there is no `finalmente`.
- The name after `capturar` goes without parentheses and can be left out (`capturar { ... }`). It only exists inside the
  `capturar` block, may hide a name of the enclosing code (like the variable of a `para`), and cannot be a name the
  command or event already defines (`contexto`, `mensaje`...).
- It is an `Error`: `error.mensaje`, `error.nombre` and `error.pila` (`message`, `name`, `stack`). JavaScript can throw
  anything, not only an error; for a value thrown that is not one, those members are `indefinido`. Those names are only
  translated on a value the compiler knows is an `Error` (the name of a `capturar`, `nuevo Error("...")`, or `tipo Error`):
  passed to a parameter without a type, `e.mensaje` stays `mensaje`.
- `devolver` works in both blocks; a function returns on every path when both blocks do.

### Names on values without a type

On a value without a type (a parameter, what comes from `js(...)`...), the compiler cannot know which JavaScript name a
member stands for. It decides when the code runs: the value's own member wins, and the built-in one is used otherwise.
This has limits:

- A result saved in a variable keeps the type the compiler guessed. After `var r es t.filtrar(1)`, `r` is taken as a list,
  so `r.mapear(f)` is always `map`, even if `t` had its own `filtrar` that returned something with its own `mapear`.
- `Conjunto|indefinido` is not enough to know it is a set: `x.agregar(1)` becomes `push`, also inside `si (x)`. Declare it
  as `tipo Conjunto` to get `add`.
- In a class that extends `Conjunto`, `super.agregar(v)` becomes `super.push(v)`, which a set does not have.

---

## Safety

The actions that change a server (`crear`, `editar` and `borrar canal`, `banear`, `desbanear`, `expulsar`, `dar rol`
and `quitar rol`) come with
barriers that are part of the generated code and that the `.chord` file cannot turn off:

- Never inside a loop, nor in the event that would set them off again (`crear canal` in `canalCreado`, `desbanear` in
  `usuarioBaneado`, `expulsar` in `entradaMiembro`...).
- A `razon` for every deletion and every moderation action; the audit log also records who ordered it.
- Inside a command, whoever runs it needs the permission (*Manage Channels*, *Ban Members*, *Kick Members* or *Manage Roles*); in an event
  the bot acts alone. The `servidor` has to be the one the command runs in, and `editar`/`borrar canal` only work on channels
  that person can see.
- A quota per server and action in a window of 10 minutes (10 to create a channel, 10 to edit, 5 to delete; 3 bans, 5 unbans,
  5 kicks, 30 roles given, 10 roles taken) that doubles for every order of magnitude of servers the bot is in, up to ×8. Ids are compared in their canonical
  form, so `11` and `011` share one quota.
- `banear` and `expulsar` never target the bot, the owner of the server or whoever runs the command, and inside a command the target's
  highest role must be below the invoker's (the owner is exempt). A 403 from Discord is rewritten in Spanish.

`dar rol` and `quitar rol` give a member a role or take it away. `usuario`, `rol` (the id of the role or its object) and
`razon` are required, and `servidor` is optional:

```
dar rol {
    usuario miembro
    rol "123456789012345678"
    razon "bienvenida"
}
```

The barrier is on the role, not on the member: inside a command it has to be below the highest role of whoever runs it
(the owner is exempt), and that person needs *Manage Roles*. So a command where an ordinary member gives a role to
themselves is refused; in an event, such as `entradaMiembro`, the bot acts alone.

`crear canal` and `editar canal` take `permisos`, the permissions of the channel for a role or a member:

```
editar canal {
    canal canal
    permisos [ { rol "123" denegar ["enviarMensajes"] } { miembro usuario permitir ["verCanal", "enviarMensajes"] } ]
}
```

It only adds: whoever is not named keeps their permissions, and a role or member that is named keeps the ones not listed. A
channel created in a category with `permisos` starts from the permissions of the category. Inside a command, whoever runs it
also needs *Manage Roles* and every permission they give or take away. There is no way yet to remove an entry.

Deleting a message (`mensaje.borrar()`) has only the first of these barriers: never inside a loop. It needs no `razon`, no
permission of whoever runs the command and has no quota.

Reading a channel is held to the same rules. `obtener canal { nombre "general" }` (optionally narrowed with `tipo` and
`categoria`) fails when no channel or more than one has that name, and only counts the channels whoever runs the command
can see, so the answer never reveals one they cannot; by `id` it gives one answer whether the channel does not exist, is in
another server or is not visible. `listar canales` also filters by `nombre` and `nombreContiene`.

Known and accepted limits: the barriers do not cover `js("...")` nor the direct use of `cliente`, `contexto` and the Seyfert
objects; an action written inside a function that a loop calls is not seen as inside the loop (the quota is what is left); and
the quota lives in memory, so it is lost when the bot restarts and is not shared between instances.

---

## Project Structure

- `src/chord/`: the base language (lexer, parser, analyzer, generator, core library).
- `src/dischord/`: the Discord layer: its parser extension, analysis rules and code generator.
- `src/cli/`: the command line.
- `tester/tests/`: test cases that double as code samples.

---

## License

This project is licensed under the **ISC License**. See the [LICENSE](LICENSE) file for details.

## Contributing

Contributions are welcome! Check our [Contributing Guidelines](CONTRIBUTING.md).
