import './lib/consoleRuntime.js';
function ejecutor(cumplir, rechazar) {
    cumplir(1);
}
function mostrar(valor) {
    console.log(valor);
}
function avisar(motivo) {
    console.log('Falló:', motivo);
}
function cerrar() {
    console.log('Terminado');
}
function proteger(promesa) {
    return promesa.catch(avisar);
}
let p = new Promise(ejecutor);
let siguiente = p.then(mostrar).catch(avisar).finally(cerrar);
let q = Promise.reject(2);
q.then(mostrar, avisar);
proteger(q);
console.log(siguiente);
