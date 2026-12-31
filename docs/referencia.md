# Reference

Details of the command line, the checks of the compiler, the language and the safety barriers.

## Command line at a glance

| Option | What it does |
| :--- | :--- |
| `--no-run` | Compiles without running the resulting bot. |
| `--check` | Runs every phase without writing anything or running the bot. On a file it checks only that file (for the whole project: `--check src`). It also works on files inside subfolders of `src/`: the project root is the nearest `package.json`. |
| `--json` | Prints the diagnostics as a single JSON document. Without `--check` the bot is run afterwards; an editor wants `--check --json`. |
| `--stdin`, `--stdin-filepath <path>` | Compiles the code on standard input as if it were that file. |
| `--emit tokens\|ast\|exports` | Prints the tokens, the syntax tree or the exported names (with their signatures) of a `.chord` file as JSON. |
| `-o, --out-dir <dir>` | Output directory. |
| `-d, --debug <phase>`, `-D, --depth <level>` | Debug output of `lexer`, `parser`, `generator` or `all`, and how deep it is inspected. |
| `run <file.js>` | Runs code that was compiled earlier. |
| `corelib [--json]` | Prints the vocabulary of the language (keywords, classes, blocks, events), for editors. |

Exit codes: `0` ok, `1` the code has errors (or the bot failed), `2` the tool could not do its job.

The `--json` document is `{ "ok", "diagnostics": [ { file, phase, severity, message, line, column } ] }`. `severity` is
`error` or `warning`; `ok` is `true` when there is no `error`, so a warning alone keeps `ok` and the exit code `0`.

A project is compiled all at once: if any file fails, nothing is written to `dist/`.

### Warnings: missing intents

The compiler warns about what Discord will never send the bot because `intenciones` does not ask for it. It only does so
when the files compiled are the whole bot: exactly one `encender bot`, so not a file checked on its own nor `--stdin`. It
warns about an event without its intent (`mensajeCreado` needs `MensajesDelServidor` or `MensajesDirectos`, `entradaMiembro`
needs `MiembrosDelServidor`...), the text of the messages of `mensajeCreado`/`mensajeEditado` without `ContenidoDelMensaje`,
and the commands run with a prefix other than `/`, which need a message intent (`MensajesDelServidor` or `MensajesDirectos`)
and `ContenidoDelMensaje`. Without `--json` they are printed on stderr as `AVISO [file:line:column] ...` after compiling
and before running the bot. A warning never stops the compilation and the compiler never adds an intent by itself. The
privileged ones (`MiembrosDelServidor`, `EstadosDelServidor`, `ContenidoDelMensaje`) also have to be switched on in the Discord
developer portal.

## What the compiler checks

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
- A member of `mensaje` in `mensajeBorrado` read without looking at it first: the message may not be cached, and then only
  `mensajeId`, `canalId` and `servidorId` are there. `si (mensaje) { ... }`, `mensaje y ...`, a `si (no mensaje) { devolver }`
  before it or an `intentar` around it are enough.
- A command or an event inside `src/` but outside `src/comandos/` or `src/eventos/` (Seyfert would not load it), a text or a block comment that is
  never closed, a block whose closing `}` is missing at the end of the file, and the JavaScript reserved words used as names.

## Arguments by name

A call can name its parameters with `es`, after the arguments given by position:

```js
funcion saludar(txt, blabla, veces) { ... }

saludar(txt es "hola mundo", blabla es 1)
saludar("hola", veces es 2)        // blabla is indefinido
```

It works with the functions, methods and constructors declared in the same file, and with the functions imported with
`{ }` from a `.chord` file or an installed library (`lib:`), with its classes (the constructor and the `@fijar` methods) and
with the functions of a module imported without braces (`otro.cargar(veces es 2)`). It does not work with the methods of
an instance of an imported class, plain JavaScript, the core library or a value without a type. The arguments are evaluated in the order of the parameters. An assignment as an argument
goes in parentheses: `f((x es 5))`.

## Packages

`importar { x } desde "paquete"` imports a package installed in `node_modules`, as Node resolves it. A file of the project
with that name (`paquete.chord` beside the importing file) wins over the package. Like a module of Node, what comes from
it has no type.

## Importing under another name

`importar { enviar como publicar, peticion } desde "lib:internet"` imports `enviar` and calls it `publicar` in this file.
The exported name may be a reserved word, which is then only importable with `como`; the new name may not. What the
compiler knows of the original (that it is `@asincrono`, its parameters) goes with the new name. `como` means this only
between the braces of an import, so it stays free as a name everywhere else.

## Modules of Node

`importar { existsSync } desde "node:fs"` or `importar rutas desde "node:path"` import a module Node ships with, as it is.
What comes from it has no type, so the compiler does not check how it is used.

The compiler cannot know which functions of a module of Node or a package return a promise, so it awaits every call that
reaches one (`leer()`, `fs.promises.readFile()`), which does nothing to a value that is not a promise. It does not where the
code cannot wait (a function without `@asincrono`), nor between the links of a chain (`pedir().then(...)` awaits the end,
not `pedir()`).

## Error handling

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

`lanzar` makes a failure of your own, which a `capturar` receives like any other:

```js
si (saldo < precio) {
    lanzar "No tienes saldo suficiente"      // the same as lanzar nuevo Error("...")
}
```

A text or a number becomes an `Error` with it as its message; an error (the one of a `capturar`, a `nuevo Error`) is thrown
as it is. `lanzar` is a reserved word, like `devolver`: a method or a key can be called that, a function or a variable cannot.

## Buttons, modals and containers

A declared button may leave out its `id`: it comes from its name (`AbrirTicket` is `abrir-ticket`). Writing it is still
possible, also with braces. In `alPulsarId` a button can be named (`AbrirTicket funcion`).

A `componente` is what answers a button, a menu or a modal for as long as the bot exists, one per file of `src/componentes/`:

```
nuevo componente boton CerrarTicket {
    filtro canal.nombre.empiezaCon("ticket-")      // optional

    borrar canal {
        canal canal
        razon "cerrado por {usuario.id}"
    }
}
```

Its `id` also comes from the name and may be written (a fixed text). It finds `usuario`, `miembro`, `canal`,
`servidorId`, `interaccion`, `cliente` and, in a modal, `campos`. Anyone who can press it runs it, but **its actions ask
of whoever pressed the same permissions a command asks of whoever runs it** (`Gestionar canales` to create one, seeing the
channel to read it...). A refused action is logged and the press is only acknowledged. When the point is that anyone may,
as in a button that opens a ticket, write `comoBot verdadero`: the bot then acts alone, as in an event, so check who it
is yourself.

```
nuevo componente boton AbrirTicket {
    comoBot verdadero

    abrirTicket(usuario.nombre)
}
```

A press that `filtro` turns down, or that the code does not answer, is acknowledged and nothing else happens: use a `si`
to explain. Two `componente` of the same kind with the same `id` are an error.

`componente` is not a reserved word.

A modal is a form of 1 to 5 text fields, shown with `mostrar modal` from a slash command, a button or menu component,
`evento interaccion` or the `alPulsarId` function of a collector, which takes the interaction as its first parameter:

```
nuevo modal Motivo {
    titulo "Abrir ticket"
    campos {
        razon {
            etiqueta "¿Qué pasa?"
            estilo "parrafo"      // or "corto", the default
            // requerido falso, ejemplo "...", valor "...", minimo 1, maximo 500
        }
    }
}

nuevo componente boton AbrirTicket {
    mostrar modal Motivo
}
```

`nuevo componente modal Motivo { ... }` receives it, with what was written in `campos.razon`.

A `contenedor` is a container of Discord's components v2. A message with one has no `contenido`, `embed` nor `boton`:

```
nuevo contenedor Panel {
    color "Verde"
    bloques [
        { texto "# Soporte" }
        {
            texto ["Abre un ticket", "Respondemos pronto"]      // with miniatura "url" or boton X beside it
            boton AbrirTicket
        }
        {
            separador verdadero      // with or without a line
            separacion "grande"      // or "pequeno"
        }
        { galeria ["https://..."] }
        { botones [AbrirTicket] }
    ]
}

enviar mensaje {
    canal canal
    contenedor Panel
}
```

A selection menu is declared like a button and answered by a `componente menu`, which finds what was picked in `valores`:

```
nuevo menu Categoria {
    ejemplo "Elige una categoría"
    opciones [
        { etiqueta "Soporte" valor "soporte" descripcion "Algo no va" }
        { etiqueta "Ventas" }          // without valor, the label is the value
    ]
    // minimo 1, maximo 2                (with only minimo, maximo is the number of options)
}

enviar mensaje {
    canal canal
    menu Categoria                     // or a list; each menu takes a row. Also { menu Categoria } in bloques
}

nuevo componente menu Categoria {
    enviar mensaje {
        contenido "Has elegido {valores}"
        privado verdadero
    }
}
```

`privado verdadero` answers so that only whoever ran the command or used the component sees it. It takes no `canal` nor
`usuario`, does not work in an event, and fails with a prefix command rather than send it in public.

`leer mensajes { canal canal limite 100 }` (one property per line) gives the last messages of a channel of the server,
oldest first: 100 by default, up to 1000. A command needs whoever runs it to see the channel and its history. Without the
`ContenidoDelMensaje` intent they come without text.

## The bot's servers

`cliente.servidores()` gives every server the bot is in, each with its `id` and `nombre`, asking Discord for as many
pages as it takes. It is asynchronous, also on a parameter that holds the client (`funcion f(cli) { cli.servidores() }`),
so the function that calls it has to be `@asincrono`.

## Today's date

`Fecha.diaActual()` and `Fecha.semanaActual()` number today and this week since 1970, in UTC; a week starts on Monday.
They are numbers to compare with each other or to save, not the day of the month (`fecha.dia()`).

## Members and messages

Besides what a `Usuario` has, a `Miembro` (the member of a server event, `mensaje.miembro`...) has:

- `miembro.roles`: the ids of its roles, without `@everyone`; `miembro.tieneRol(rolId)` asks for one of them.
- `miembro.esImpulsor` and `miembro.premiumDesde`: whether it boosts the server, and since when (a `Fecha`, or
  `indefinido`).

A `Mensaje` has its `fecha` (a `Fecha`), its `embeds` and `autorInteraccion`: who used the command or component the
message answers to, or `indefinido`. Each embed is read with `titulo`, `descripcion`, `url`, `imagen` and `miniatura`
(these two are the link), any of which may be `indefinido`. Without the `ContenidoDelMensaje` intent, the embeds of other
people's messages come empty.

## Actions in functions

An `@asincrono` function outside every command, event and component may perform actions and `enviar mensaje`, also from
another file (`exportar @asincrono funcion abrirTicket (nombre) { ... }`). It acts with the context of whoever called it:
the same permission, server and quota checks, and the same refusal in the event the action would set off. It has no
injected names (pass `canal` or `usuario` as arguments). Called with no handler behind it, as from a `recolector` or at
start, it fails. Calling it inside a loop is rejected for functions of the same file, and so is one that changes the
server and calls itself; between files only the quota limits it.

Compiling the whole project, a button or a modal that nothing answers is an error: a `componente`, an `alPulsarId` key or,
for any of them, an `evento interaccion`. Dynamic ids are not checked.

## Names on values without a type

On a value without a type (a parameter, what comes from `js(...)`...), the compiler cannot know which JavaScript name a
member stands for. It decides when the code runs: the value's own member wins, and the built-in one is used otherwise.
This has limits:

- A result saved in a variable keeps the type the compiler guessed. After `var r es t.filtrar(1)`, `r` is taken as a list,
  so `r.mapear(f)` is always `map`, even if `t` had its own `filtrar` that returned something with its own `mapear`.
- `Conjunto|indefinido` is not enough to know it is a set: `x.agregar(1)` becomes `push`, also inside `si (x)`. Declare it
  as `tipo Conjunto` to get `add`.
- In a class that extends `Conjunto`, `super.agregar(v)` becomes `super.push(v)`, which a set does not have.

## Safety

The actions that change a server (`crear`, `editar` and `borrar canal`, `banear`, `desbanear`, `expulsar`, `dar rol`,
`quitar rol`, `borrar rol`, `crear invitacion` and `borrar invitacion`) come with
barriers that are part of the generated code and that the `.chord` file cannot turn off:

- Never inside a loop, nor in the event that would set them off again (`crear canal` in `canalCreado`, `desbanear` in
  `usuarioBaneado`, `expulsar` in `entradaMiembro`...).
- A `razon` for every deletion and every moderation action; the audit log also records who ordered it.
- Inside a command, whoever runs it needs the permission (*Manage Channels*, *Ban Members*, *Kick Members* or *Manage Roles*); in an event
  the bot acts alone. The `servidor` has to be the one the command runs in, and `editar`/`borrar canal` only work on channels
  that person can see.
- A quota per server and action in a window of 10 minutes (10 to create a channel, 10 to edit, 5 to delete; 3 bans, 5 unbans,
  5 kicks, 30 roles given, 10 roles taken, 5 roles deleted, 10 invitations created, 5 deleted) that doubles for every order of magnitude of servers the bot is in, up to ×8. Ids are compared in their canonical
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

`borrar rol` deletes a role of the server. `rol` and `razon` are required and `servidor` is optional:

```
borrar rol {
    rol "123456789012345678"
    razon "ya no se usa"
}
```

It has the same barrier on the role, and also refuses a role managed by an integration (the one of a bot, of the boosters...).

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

`crear invitacion`, `listar invitaciones` and `borrar invitacion` handle the invitations of the server:

```
var invitacion es crear invitacion {
    canal canal          // required
    duracion 3600        // seconds, up to 7 days; 0 never expires
    usosMaximos 5        // up to 100; 0 has no limit
    unica verdadero      // do not reuse an invitation with the same settings
    razon "bienvenida"
}

var todas es listar invitaciones { }

borrar invitacion {
    codigo invitacion    // the code, or an invitation given by the two above
    razon "ya no hace falta"
}
```

An invitation has `codigo`, `enlace`, `canalId`, `usos` (times used), `usosMaximos`, `duracion` and `creadorId`. Inside a command, creating
one needs *Create Invite* and seeing the channel; listing and deleting need *Manage Server*. Only an invitation of the
server can be deleted. A channel whose own permissions forbid inviting is only checked against the bot, by Discord.

Reading a channel is held to the same rules. `obtener canal { nombre "general" }` (optionally narrowed with `tipo` and
`categoria`) fails when no channel or more than one has that name, and only counts the channels whoever runs the command
can see, so the answer never reveals one they cannot; by `id` it gives one answer whether the channel does not exist, is in
another server or is not visible. `listar canales` also filters by `nombre` and `nombreContiene`.

Known and accepted limits: the barriers do not cover `js("...")` nor the direct use of `cliente`, `contexto` and the Seyfert
objects; an action written inside a function that a loop calls is not seen as inside the loop (the quota is what is left); and
the quota lives in memory, so it is lost when the bot restarts and is not shared between instances.
