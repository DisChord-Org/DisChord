# DisChord

**Experimental Natural-Syntax Programming Language Transpiler**

DisChord is a programming language that replaces symbolic operators with natural, Spanish word-based keywords, and compiles to standard JavaScript. On top of the base language (`chord`) it has a layer for Discord bots (`dischord`) that translates to [Seyfert](https://github.com/tiramisulabs/seyfert).

[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![Version](https://img.shields.io/badge/Version-1.11.0-green.svg)](package.json)
[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/DisChord-Org/DisChord)

---

## Features

- Operators and keywords are Spanish words: `mas`, `menos`, `por`, `entre`, `y`, `o`, `no`, `igual`, `mayor`, `menor`.
- Optional static types (`tipo`, `->`), checked before generating code.
- Discord bots with little boilerplate: commands, events, messages, buttons, embeds, channels, roles, invitations and moderation.
- Files, directories and paths (`Archivo`, `Directorio`, `Ruta`), and Node modules (`importar ... desde "node:fs"`).
- Compiles to JavaScript (ES Modules) with no configuration.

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

Commands and events go one per file in `src/comandos/` and `src/eventos/` (create them yourself, or let the code editor do it). The compiler rejects them anywhere else in `src/`.

```
mi-bot/
└── src/
    ├── index.chord     (encender bot)
    ├── comandos/       (one command per file)
    │   └── ping.chord
    └── eventos/        (one event per file)
```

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

## Command line

`chord run .` compiles and runs a project. These are the main options of the compiler:

| Option | What it does |
| :--- | :--- |
| `--no-run` | Compiles without running. |
| `--check` | Checks for errors without writing anything. |
| `--json` | Prints the diagnostics as JSON, for editors. |

## Safety

The actions that change a server (channels, bans, kicks, roles and invitations) carry barriers in the generated code that a `.chord`
file cannot turn off: never inside a loop, a `razon` to delete or moderate, inside a command the permission of whoever runs it,
and a quota per server. `js("...")` and the direct use of the Seyfert objects are not covered.

## Documentation

- The language is taught in the tutorials of the DisChord website.
- [Reference](docs/referencia.md): every option, what the compiler checks, error handling and the safety barriers in detail.
- [How the compiler is made](docs/README.md) (in Spanish). The source is in `src/chord` (the language), `src/dischord`
  (the Discord layer) and `src/cli`; the tests, in `tester/tests`, double as code samples.

---

## License

This project is licensed under the **ISC License**. See the [LICENSE](LICENSE) file for details.

## Contributing

Contributions are welcome! Check our [Contributing Guidelines](CONTRIBUTING.md).
