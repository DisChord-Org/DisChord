import { enviar as publicar, format as formatear, toString, constructor } from 'node:util';
import { buscar as hallar } from './otro.js';
async function probar() {
    await publicar(await formatear('a'));
    let encontrado = await hallar('x');
}
