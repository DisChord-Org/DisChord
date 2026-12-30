import { chordRoles } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';
function rolesDe(persona) {
    return chordRoles(persona);
}
let datos = { roles: ['r1', 'r2'] };
console.log(rolesDe(datos));
