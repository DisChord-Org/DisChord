import { chordLlamar } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';
function partir(t) {
    return chordLlamar(t, 'partir', 'split', ',');
}
function gritar(t) {
    return chordLlamar(t, 'mayusculas', 'toUpperCase');
}
console.log(partir('a,b'));
console.log(gritar('a'));
