# Eventos

`tables/mappings/events.ts` asocia cada nombre en español con su evento de Seyfert (`mensajeCreado` → `messageCreate`, `entradaMiembro` → `guildMemberAdd`). `RenamedEvents` recoge los nombres antiguos (`ban` → `usuarioBaneado`) y `ValidateEventRule` lo indica en el error. Campos de cada entrada:

| Campo | Qué hace |
| --- | --- |
| `params` | Los parámetros del handler, en el orden de Seyfert: un nombre, `{ destructure: [...] }` o `{ fields: {...} }`. |
| `guard` | Condición que hace `return` antes del programa. `mensajeCreado` y `mensajeEditado` ignoran los mensajes del propio bot; `expulsado`, los servidores que solo se cayeron. |
| `derived` | Nombres que el handler declara a partir de los parámetros (`servidorId`, `mensajeId`, `canalId`). |
| `normalized` | Parámetros que se reasignan tras `derived`: `mensajeBorrado` deja `mensaje` como `indefinido` si no estaba en caché; `rolBorrado` convierte `{ guildId, roleId }` en `{ id, guildId }`. |
| `types` | El tipo de un nombre cuando difiere del de `InjectedTypes`. |
| `once` | Solo `encendido`: se emite como `{ name: 'ready', once: true }`. |
| `intents` | Las intenciones que necesita (ver [Intenciones](intenciones.md)). |

`EventVisitor` genera `createEvent({ data, async run(...) { guard; derived; normalized; ... } })`. `eventGuildSource()` dice de qué servidor parte una acción dentro de un evento; un evento sin servidor (`encendido`, `limitado`) no tiene uno por defecto.
