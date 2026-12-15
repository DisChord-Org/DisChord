# Suite de tests (`tester/`)

`tester/run.ts` arranca `Tester`, que busca recursivamente los `.ts` y `.js` bajo `tester/tests/` (salvo `expected.*` y `.d.ts`) y ejecuta cada clase que extienda `Test`. Termina con código `1` si falla algún caso.

```bash
corepack pnpm test            # tsx ./tester/run.ts
corepack pnpm test:update     # regenera los snapshots
corepack pnpm typecheck       # tsc --noEmit
```

Cada caso vive en `tester/tests/<Área>/<Caso>/` y es de una de dos formas:

1. **Snapshot**: `input.chord`, `expected.ast.json` y `expected.js`, más una clase `<Caso>Test.ts`. Si falta un snapshot, se crea en la primera ejecución. La comparación es exacta: el AST como JSON y el código tras Prettier.
2. **Error esperado**: la clase define `expectedError` con un fragmento del mensaje, y el caso pasa si la compilación lanza un error que lo contiene. No hay snapshots.

Algunas clases no usan snapshots: `CLI/CheckSingleFileAlone` lanza el CLI como proceso y lee su JSON. Un refactor nunca debería necesitar `test:update`: revisa todo el diff si lo usas.
