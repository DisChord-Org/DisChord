import './lib/consoleRuntime.js';
let fallo = new Error('algo salió mal');
console.log(fallo.message, fallo.name);
function describir(persona) {
    return persona.nombre + ': ' + persona.mensaje;
}
console.log(describir({ nombre: 'Ana', mensaje: 'hola' }));
