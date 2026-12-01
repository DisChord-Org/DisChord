import './lib/consoleRuntime.js';
function avisar() {
    console.log('avisado');
    return true;
}
let listo = true;
listo && avisar();
