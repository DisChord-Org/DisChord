import './lib/consoleRuntime.js';
let error = 'ninguno';
let texto = '{';
try {
    console.log(JSON.parse(texto));
} catch (error) {
    console.log(error.name + ': ' + error.message);
    console.log(error.stack);
}
console.log(error);
