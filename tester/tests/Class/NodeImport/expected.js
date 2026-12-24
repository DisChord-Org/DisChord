import './lib/consoleRuntime.js';
import { existsSync } from 'node:fs';
import * as _rutas from 'node:path';
const rutas = _rutas.default || _rutas;
console.log(existsSync('.'));
console.log(rutas.basename('/a/b.txt'));
