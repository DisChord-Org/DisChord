import { chordLlamar } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';
function f(p) {
    console.log(p.dia);
    return chordLlamar(p, 'mayusculas', 'toUpperCase');
}
console.log(f('a'));
