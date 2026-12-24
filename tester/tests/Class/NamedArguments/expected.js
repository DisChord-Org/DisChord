import './lib/consoleRuntime.js';
function saludar(txt, blabla, veces) {
    console.log(txt, blabla, veces);
}
saludar('hola mundo', 1);
saludar('hola', undefined, 3);
saludar('hola', undefined, 2);
class Caja {
    constructor(ancho, alto) {
        this.ancho = ancho;
        this.alto = alto;
    }

    mover(dx, dy) {
        return dx + dy;
    }
}
class Cubo extends Caja {
    constructor(lado) {
        super(lado, lado);
    }
}
let c = new Caja(1, 2);
console.log(c.mover(doble(4), 2));
function doble(n) {
    return n + n;
}
let total = undefined;
console.log((total = 5));
saludar((total = 6));
