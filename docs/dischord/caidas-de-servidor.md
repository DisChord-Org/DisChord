# Caídas de servidor (`GuildOutageRuntime`)

Discord manda `GUILD_CREATE` tanto cuando el bot entra en un servidor como cuando uno que ya tenía vuelve de una caída, y el paquete no distingue los dos casos; sin arreglo, `invitado` se ejecutaría en cada recuperación. `GuildOutageRuntime` genera el `handlePayload` que `ClientInitVisitor` pone en `new Client({...})`:

- Recuerda en un `Set` los servidores que ve caer (`GUILD_DELETE` con `unavailable`).
- Cuando llega un `GUILD_CREATE` de uno de ellos, lo renombra a `RAW_GUILD_CREATE`, que Seyfert trata como carga de caché y no dispara `guildCreate`.
- Un `GUILD_DELETE` sin `unavailable` (el bot salió del servidor) lo borra del conjunto, así una nueva invitación vuelve a ejecutar `invitado`.
- Va en el cliente y no en `invitado` porque debe ver todos los `GUILD_DELETE`, también en un bot sin el evento `expulsado`.

`ClientInitVisitor` desactiva además en la caché `bans`, `emojis`, `stickers`, `roles` y `presences`; por eso los eventos de roles y de borrado traen objetos parciales y `normalized` los completa.
