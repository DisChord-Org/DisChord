import './lib/consoleRuntime.js';
function medir(texto) {
    try {
        return texto.length;
    } catch {
        return 0;
    }
}
let n = medir('doce');
console.log(n);
