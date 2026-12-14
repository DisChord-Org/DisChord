import { chordLlamar } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';
class Caja {
    partir(x) {
        return x;
    }
}
function g(p) {
    return chordLlamar(p, 'partir', 'split', ',');
}
let c = new Caja();
console.log(c.partir('a'));
console.log(g(c));
