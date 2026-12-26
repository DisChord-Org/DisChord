import { chordLongitud } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';
import { Persona } from './otro.js';
import * as _todo from './otro.js';
const todo = _todo.default || _todo;
import * as _fs from 'node:fs';
const fs = _fs.default || _fs;
import { readFile } from 'node:fs/promises';
let p = new Persona('Ana', 3);
let q = await Persona.crear('a', 'b');
let r = await todo.cargar('x', 2);
let s = todo.saludar('hola');
let t = await readFile('package.json', 'utf8');
let h = await fs.existsSync('package.json');
let u = await fs.promises.readFile('package.json', 'utf8').then((x) => x.length);
function sinEspera() {
    return fs.existsSync('package.json');
}
console.log(q, r, s, chordLongitud(t), h, u, sinEspera());
