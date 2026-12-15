# Ejemplo

Fuente (`tester/tests/loops/ArrayLoop/input.chord`):

```chord
var milista es [ "uno", "dos", "tres" ]

para (item en milista) {
    consola.imprimir(item)
}
```

Salida (`expected.js`):

```js
import { chordIterable } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';
let milista = ['uno', 'dos', 'tres'];
for (let item of chordIterable(milista)) {
    console.log(item);
}
```

Los dos imports vienen del Analyzer: `chordIterable` por el `para` sobre una lista y el módulo de consola por `consola.imprimir`.
