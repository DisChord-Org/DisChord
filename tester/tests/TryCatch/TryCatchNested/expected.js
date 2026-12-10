import './lib/consoleRuntime.js';
try {
    try {
        console.log(JSON.parse('{'));
    } catch (error) {
        console.log('dentro: ' + error.message);
    }
} catch (error) {
    try {
        console.log(error.message);
    } catch (error) {
        console.log('otra vez: ' + error.message);
    }
}
