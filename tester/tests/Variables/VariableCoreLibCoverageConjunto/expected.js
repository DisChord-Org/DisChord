import './lib/consoleRuntime.js';
function mostrar(valor) {
    console.log(valor);
}
let c = new Set();
c.add(1);
c.forEach(mostrar);
let v = c.values();
let k = c.keys();
let e = c.entries();
console.log(v, k, e);
