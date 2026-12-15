# Módulos compartidos

Algunas salidas necesitan código de runtime que se escribe una sola vez en `dist/`.

- `SharedModule` (`src/chord/model/SharedModule.ts`): `{ path, content }`, con `path` relativo a `dist/`.
- `runtimeHelpersModule` (`corelib/runtime/runtimeHelpers.ts`) escribe `lib/runtimeHelpers.js` con `chordIterable`, `chordLlamar`, `chordTiene`, `chordLongitud` y los de `Mates`/`Aleatorio`.
- `consoleRuntimeModule` (`corelib/runtime/consoleRuntime.ts`) escribe `lib/consoleRuntime.js`, el override de `console.log`.
- Los módulos propios de Discord (`createMessage`, moderación, extensiones) están en `src/dischord/corelib`.

