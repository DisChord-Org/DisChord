import { chordLlamar } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';
class Caja {
    x = 'a';

    f() {
        return chordLlamar(this.x, 'mayusculas', 'toUpperCase');
    }
}
console.log(new Caja().f());
