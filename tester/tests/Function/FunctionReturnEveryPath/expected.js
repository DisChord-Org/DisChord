import './lib/consoleRuntime.js';
function signo(n) {
    if (n > 0) {
        return 'positivo';
    } else if (n < 0) {
        return 'negativo';
    } else {
        return 'cero';
    }
}
function tras(n) {
    return 'fin';
    console.log(n);
}
let a = signo(1);
let b = tras(2);
console.log(a);
console.log(b);
