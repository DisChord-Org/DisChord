# Barreras de canales y moderación

`corelib/runtime/channels.ts` y `moderation.ts` se escriben una vez en `dist/lib/` cuando un fichero los necesita (`RequiresActionHelpersRule` inserta el import). `channels.ts` expone `crear`, `editar` y `borrar canal`, `ChannelReadRuntime.ts` la lectura (`obtener` y `listar canales`, sin cuota) y `moderation.ts` `banear`, `desbanear`, `expulsar`, `dar rol`, `quitar rol` y `borrar rol` (estas tres en `RoleRuntime`, que el módulo incluye). `invitations.ts` expone `crear`, `listar` y `borrar invitacion`. Un cambio en estos módulos pasa por revisión.

| Acción | Cuota por ventana | Permiso del invocador | No puede ejecutarse dentro de |
| --- | --- | --- | --- |
| `crear canal` | 10 | ManageChannels | `canalCreado` |
| `editar canal` | 10 | ManageChannels | `canalEditado` |
| `borrar canal` | 5 | ManageChannels | `canalBorrado` |
| `banear miembro` | 3 | BanMembers | `usuarioDesbaneado` |
| `desbanear usuario` | 5 | BanMembers | `usuarioBaneado` |
| `expulsar miembro` | 5 | KickMembers | `entradaMiembro` |
| `dar rol` | 30 | ManageRoles | |
| `quitar rol` | 10 | ManageRoles | |
| `borrar rol` | 5 | ManageRoles | `rolBorrado` |
| `crear invitacion` | 10 | CreateInstantInvite | |
| `listar invitaciones` | sin cuota | ManageGuild | |
| `borrar invitacion` | 5 | ManageGuild | |

Cada llamada pasa por estas comprobaciones, en orden:

1. **Contexto.** Dentro de un comando, el servidor debe ser el del contexto y el canal debe pertenecer a él.
2. **Permiso de quien ejecuta** (`InvokerRuntime`). El dueño del servidor y `Administrator` lo tienen todo. Quien está aislado (timeout) es rechazado. Los permisos se calculan con sus roles y `@everyone`, no con `member.permissions`, porque en un comando de barra ese campo recoge también los overwrites del canal donde se ejecutó.
3. **Visibilidad.** Quien ejecuta el comando debe ver el canal que se lee o se toca (`canSee` aplica los overwrites de `@everyone`, de sus roles y de él).
4. **Cuota** (`QuotaRuntime`). La clave es `servidor:acción`, la ventana son 10 minutos y la cuota efectiva es la base × 2 por cada orden de magnitud de servidores del bot, con tope ×8. Los contadores viven en memoria y se pierden al reiniciar.
5. **`banear` y `expulsar`.** El objetivo no puede ser el bot, el dueño ni quien ejecuta. Dentro de un comando, su rol más alto debe estar por debajo del de quien ejecuta (el dueño está exento). Un 403 de Discord se reescribe en español.
6. **Razón.** Va precedida de `[DisChord] comando <nombre> por <id>` o `[DisChord] evento` y se corta a 512 caracteres. En moderación es obligatoria.

## Invitaciones

- `crear`: el canal debe ser del servidor del contexto y, en un comando, verlo quien lo ejecuta. El permiso se mira en el servidor, no en los overwrites del canal.
- `listar`: es una lectura, pero pide `Gestionar servidor` porque cada código deja entrar.
- `borrar`: Discord borra solo con el código, así que antes se comprueba que la invitación sea del servidor. El código solo admite letras, dígitos y guiones porque va en la URL.

## `dar rol`, `quitar rol` y `borrar rol`

La barrera es sobre el rol, no sobre quien lo recibe o lo pierde (`RoleRuntime`):

- El rol tiene que existir en el servidor (se lee por REST, no de la caché) y no puede ser `@everyone`.
- Dentro de un comando, debe estar por debajo del rol más alto de quien ejecuta; el dueño está exento. Quien ejecuta necesita `Gestionar roles`, así que un comando donde un miembro normal se pone un rol se rechaza.
- En un evento no hay invocador: el límite es la jerarquía del propio bot, que comprueba Discord.
- Se llama al proxy de Seyfert porque `addRole` y `removeRole` no admiten la razón.
- `borrar rol` no tiene usuario objetivo (`prepareServer`) y además rechaza un rol gestionado por una integración (`managed`). Usa `roles.delete`, que sí admite la razón.

## `permisos`

`crear canal` y `editar canal` admiten `permisos [ { rol "id" permitir [...] denegar [...] } { miembro usuario permitir [...] } ]`. Los nombres están en `tables/mappings/channelPermissions.ts` (solo permisos de canal) y sus bits se suman al compilar.

- **`editar` solo añade** (`OverwriteRuntime`): lee los permisos actuales por REST, combina bit a bit y escribe con un PUT por rol o miembro nombrado. Lo demás no se toca. Todavía no hay forma de quitar una entrada.
- **`crear` en una categoría** parte de los permisos de la categoría, porque un canal creado con alguno deja de heredarlos.
- **Dentro de un comando**, quien lo ejecuta necesita además `Gestionar roles` y tener cada permiso que da o quita. Se comprueba antes de escribir nada.
- Los PUT van de uno en uno: si Discord rechaza uno, los anteriores ya quedan aplicados.

En compilación, `ValidateActionsRule` exige que la acción esté dentro de un comando o un evento y rechaza dentro de un bucle las que escriben; `ActionChecks` añade las de cada acción (`editar canal` necesita algo que cambiar, `obtener canal` pide `id` o `nombre` pero no los dos, `borrarMensajes` entre 0 y 604800 segundos); `ValidateMessageDeletionRule` rechaza `mensaje.borrar()` dentro de un bucle.

Límites conocidos ([referencia](../referencia.md), sección Safety): las barreras no cubren `js("...")` ni el uso directo de `cliente`, `contexto` y los objetos de Seyfert, y una acción dentro de una función que un bucle llama no se ve como dentro de un bucle.

## Componentes, funciones sueltas y `leer mensajes`

- En un `componente` se piden a quien pulsa los mismos permisos que en un comando a quien lo ejecuta: el `ctx` lleva `contexto`, que es lo que miran las barreras. Con `comoBot verdadero` (literal) no lo lleva y el bot actúa solo, como en un evento. Una acción rechazada solo queda en el log.
- El `filtro` que da falso reconoce la pulsación y no ejecuta nada. Dos `componente` del mismo tipo e id son un error al compilar el proyecto.
- Una función `@asincrono` de fuera de comandos y eventos toma, al ejecutarse, el contexto de quien la llama (`lib/context.js`): mismas comprobaciones de quien ejecuta, de servidor y de cuota. Se niega dentro del evento que la acción dispararía y sin contexto (recolectores, arranque). El veto de bucles solo sigue las llamadas dentro de un fichero, y una función que cambia el servidor no puede llamarse a sí misma.
- `leer mensajes` solo lee canales del servidor del contexto. En un comando, quien lo ejecuta tiene que ver el canal y tener *Leer el historial*. El resultado es una lista de `Mensaje`, así que `borrar` sigue vetado en bucles.
