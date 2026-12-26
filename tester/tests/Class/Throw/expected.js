import { chordError } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';
function dividir(a, b) {
    if (b == 0) {
        throw new Error('No se puede dividir entre cero');
    }
    return a / b;
}
class Dado {
    lanzar(x) {
        return x;
    }
}
try {
    dividir(1, 0);
} catch (error) {
    console.log(error.message);
}
try {
    let e = new Error('otro');
    throw chordError(e);
} catch (error) {
    console.log(error.message);
}
try {
    let n = 3;
    throw chordError('quedan ' + n + ' intentos');
} catch (error) {
    console.log(error.message);
}
try {
    throw new Error('nuevo');
} catch (error) {
    console.log(error.message);
}
console.log(new Dado().lanzar(5));
let datos = { lanzar: 'es una clave' };
