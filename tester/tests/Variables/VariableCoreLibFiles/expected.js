import {
    chordAgregarArchivo,
    chordCrearDirectorio,
    chordEscribirArchivo,
    chordExisteArchivo,
    chordExisteDirectorio,
    chordLeerArchivo,
    chordListarDirectorio,
} from './lib/runtimeHelpers.js';
await chordCrearDirectorio('datos');
await chordEscribirArchivo('datos/a.txt', 'hola');
await chordAgregarArchivo('datos/a.txt', ' mundo');
let contenido = await chordLeerArchivo('datos/a.txt');
let hayArchivo = await chordExisteArchivo('datos/a.txt');
let hayDirectorio = await chordExisteDirectorio('datos');
let nombres = await chordListarDirectorio('datos');
