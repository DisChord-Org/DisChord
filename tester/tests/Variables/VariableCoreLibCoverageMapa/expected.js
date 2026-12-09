import './lib/consoleRuntime.js';
function mostrar(valor, clave) {
    console.log(clave, valor);
}
let m = new Map();
m.set('a', 1);
m.forEach(mostrar);
let k = m.keys();
let v = m.values();
let e = m.entries();
console.log(k, v, e);
