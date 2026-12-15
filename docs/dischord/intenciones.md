# Intenciones

- `tables/mappings/discord.ts` traduce cada intención en español a su flag de Seyfert. Son privilegiadas `MiembrosDelServidor`, `EstadosDelServidor` y `ContenidoDelMensaje`.
- `IntentFacts.of(file, ast)` lee de cada fichero sus eventos, si tiene comandos con prefijo y su `encender bot` (intenciones, prefijo y posición).
- `MissingIntentsCheck.warnings(files)` solo actúa si hay exactamente un `encender bot`: avisa de cada evento sin sus intenciones y del contenido de los mensajes sin `ContenidoDelMensaje`. Nunca añade una intención.
- `CompileCommand` lo llama solo al compilar el bot entero, y los avisos no paran la compilación.
