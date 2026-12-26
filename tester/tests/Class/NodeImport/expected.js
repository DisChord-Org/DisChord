import './lib/consoleRuntime.js';
import { existsSync } from 'node:fs';
import * as _rutas from 'node:path';
const rutas = _rutas.default || _rutas;
console.log(await existsSync('.'));
console.log(await rutas.basename('/a/b.txt'));
