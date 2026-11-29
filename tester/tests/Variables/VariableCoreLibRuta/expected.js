import {
    chordAbsolutaRuta,
    chordDirectorioRuta,
    chordEsAbsolutaRuta,
    chordExtensionRuta,
    chordNombreBaseRuta,
    chordNombreRuta,
    chordNormalizarRuta,
    chordUnirRuta,
} from './lib/runtimeHelpers.js';
let unida = chordUnirRuta('datos', 'notas', 'a.txt');
let nombre = chordNombreRuta(unida);
let base = chordNombreBaseRuta(unida);
let extension = chordExtensionRuta(unida);
let carpeta = chordDirectorioRuta(unida);
let limpia = chordNormalizarRuta('datos/../datos//a.txt');
let completa = chordAbsolutaRuta(unida);
let esAbsoluta = chordEsAbsolutaRuta(completa);
