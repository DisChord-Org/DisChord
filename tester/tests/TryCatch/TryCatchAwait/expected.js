import './lib/consoleRuntime.js';
async function obtener(url) {
    return { datos: url };
}
async function cargarDatos(url) {
    try {
        return (await obtener(url)).datos;
    } catch (error) {
        console.log('No se pudo cargar: ' + error.message);
        return undefined;
    }
}
console.log(await cargarDatos('https://ejemplo.com'));
