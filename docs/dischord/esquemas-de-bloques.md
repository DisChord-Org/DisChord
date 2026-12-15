# Esquemas de bloques

Cada bloque de Discord (`comando`, `boton`, `embed`, `encender bot`, `recolector`, `mensaje`, `canal`, `moderacion`) tiene un `BDOSchema` en `tables/schema/`. El esquema describe la forma del bloque y no sabe nada de Discord.

- `SchemaFields.ts` construye los campos habituales: `value` (opcional), `required` (obligatorio; si no lleva mensaje, `BDOValidator` dice `En 'bloque' se esperaba 'clave'.`), `auditReason` (la `razon` obligatoria de las acciones destructivas, que queda en el registro de auditoría), `Server` (por defecto el del contexto) y los tipos `TextOrObject` y `TextOrNumber`.
- `BDOValidator.validate(node, schema)` valida un bloque; si el esquema no es `open`, rechaza las claves que no conoce. `rejectPlainBlockValue` rechaza valores que nunca pueden ser bloque (`embed 5`).
- Lo usan `ValidateCommandRule`, `ValidateButtonsRule`, `ValidateEmbedsRule` y `ValidateStartBotRule`; `ValidateActionsRule` valida cada acción contra el esquema de su fila en `DiscordActions`. En generación lo lee `chord/Generator/BDOResolver.ts`.
