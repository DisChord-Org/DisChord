import { chordEmbeds, chordUrl } from './lib/runtimeHelpers.js';
import './lib/consoleRuntime.js';
function embedsDe(mensaje) {
    return chordEmbeds(mensaje);
}
function enlaceDe(embed) {
    return chordUrl(embed);
}
let datos = { embeds: [1, 2] };
let tarjeta = { url: 'https://example.com' };
console.log(embedsDe(datos));
console.log(enlaceDe(tarjeta));
