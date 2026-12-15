# Carpetas

| Carpeta | Contenido |
| --- | --- |
| `Parser/` | `DisChordParser` y `Grammar/`: `architectural/` (`ClientParser`, `CommandParser`, `EventParser`), `components/` (botones y embeds), `features/` (`ActionParser`, `MessageParser`, `CollectorParser`). |
| `Analyzer/` | `DisChordAnalyzer` con sus reglas, `inferrers/` (`DisChordTypeInferrer`, `MessageInferrer`), `intents/`, `rules/` y `utils/`. |
| `Generator/` | `DisChordGenerator`, `visitors/` (`architectural/`, `components/`, `features/`, `VisitorHelpers.ts`) y `constants/`. |
| `corelib/` | `classes/` (`Canal`, `Mensaje`, `Miembro`, `Usuario`, `cliente`...), `extensions/` (getters en español sobre las clases de Seyfert) y `runtime/` (el JavaScript que se escribe en `dist/lib/`). |
| `tables/` | `actions.ts` (las filas de cada acción), `actionChecks.ts`, `mappings/` (`events.ts`, `discord.ts`, `commands.ts`) y `schema/`. |
