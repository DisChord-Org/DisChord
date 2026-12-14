import { chordLlamar } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';
class Caja {
    obtener(clave) {
        return clave;
    }
}
function sinTipo(t) {
    t.nombre = 'x';
    t.longitud = 7;
    console.log(chordLlamar(t, 'claves', 'keys'));
    return chordLlamar(t, 'partir', 'split', ',');
}
function conTipo(m, texto) {
    let lista = [1, 2];
    console.log(m.keys());
    console.log(m.size);
    console.log(lista.join('-'));
    console.log(lista.length);
    return texto.split(',');
}
function opcional(c) {
    return c.obtener(1);
}
function mezcla(c) {
    return chordLlamar(c, 'obtener', 'get', 1);
}
