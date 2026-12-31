import { SharedModule } from "../../model/SharedModule";

/**
 * The helper a `para` that is not over a `rango` walks through (see `LoopVisitor`).
 */
export const iterableHelper = 'chordIterable';

/**
 * The helper `lanzar` throws a value of unknown kind through (see `ThrowVisitor`).
 */
export const errorHelper = 'chordError';

/**
 * The helper a method with a translated name is called through on a receiver only known at run time.
 */
export const callHelper = 'chordLlamar';

/**
 * Subset of {@link runtimeHelperNames} that return a promise. Like a call to a user function
 * declared `@asincrono`, a call to one of these is emitted with `await`.
 * @type {ReadonlySet<string>}
 */
export const asyncRuntimeHelperNames: ReadonlySet<string> = new Set([
    'chordEsperar',
    'chordLeerArchivo', 'chordEscribirArchivo', 'chordAgregarArchivo', 'chordExisteArchivo',
    'chordListarDirectorio', 'chordCrearDirectorio', 'chordExisteDirectorio'
]);

/**
 * The shared runtime helpers module: raw JavaScript for the helpers that have no one-to-one JavaScript
 * equivalent (`esperar`, `Aleatorio.*`, `Mates.limitar`) and the three that dispatch on the receiver at
 * run time (`chordTiene`, `chordLimpiar`, `chordAgregar`, see `CoreLibDispatch.resolveUnionDispatch`; and
 * `chordLongitud`/`chordTamano` for reading `longitud`/`tamano`, `chordRoles` for `roles` on a member,
 * `chordEmbeds` for `embeds` on a message and `chordUrl` for `url` on an embed, see
 * `CoreLibDispatch.resolveUnknownPropertyDispatch`; and
 * `chordIterable`, which picks what a `para` walks, see `LoopVisitor`), and `chordLlamar`, for every other
 * translated method name on an open receiver (see `OpenReceiver`). All of them give the receiver's own
 * member of the written name, when it has one, priority over the native JavaScript one. Written once to
 * `dist/lib/runtimeHelpers.js` (only when a compiled file uses at least one) and imported by name
 * by the files that do, instead of each one duplicating them inline.
 * @type {SharedModule}
 */
export const runtimeHelpersModule: SharedModule = {
    path: 'lib/runtimeHelpers.js',
    content: `
    import { appendFile, mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
    import { basename, dirname, extname, isAbsolute, join, normalize, resolve } from 'node:path';

    async function chordEsDe(ruta, test) {
        try {
            return test(await stat(ruta));
        } catch (error) {
            if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false;

            throw error;
        }
    }

    export function chordEsperar(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    export function chordLeerArchivo(ruta) {
        return readFile(ruta, 'utf-8');
    }

    export async function chordEscribirArchivo(ruta, contenido) {
        await mkdir(dirname(ruta), { recursive: true });
        await writeFile(ruta, contenido, 'utf-8');
    }

    export async function chordAgregarArchivo(ruta, contenido) {
        await mkdir(dirname(ruta), { recursive: true });
        await appendFile(ruta, contenido, 'utf-8');
    }

    export function chordExisteArchivo(ruta) {
        return chordEsDe(ruta, info => info.isFile());
    }

    export function chordListarDirectorio(ruta) {
        return readdir(ruta);
    }

    export async function chordCrearDirectorio(ruta) {
        await mkdir(ruta, { recursive: true });
    }

    export function chordExisteDirectorio(ruta) {
        return chordEsDe(ruta, info => info.isDirectory());
    }

    export function chordUnirRuta(...partes) {
        return join(...partes);
    }

    export function chordNombreRuta(ruta) {
        return basename(ruta);
    }

    export function chordNombreBaseRuta(ruta) {
        return basename(ruta, extname(ruta));
    }

    export function chordExtensionRuta(ruta) {
        return extname(ruta);
    }

    export function chordDirectorioRuta(ruta) {
        return dirname(ruta);
    }

    export function chordNormalizarRuta(ruta) {
        return normalize(ruta);
    }

    export function chordAbsolutaRuta(ruta) {
        return resolve(ruta);
    }

    export function chordEsAbsolutaRuta(ruta) {
        return isAbsolute(ruta);
    }

    export function chordElegir(list) {
        return list[Math.floor(Math.random() * list.length)];
    }

    export function chordMezclar(list) {
        const copy = [...list];

        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }

        return copy;
    }

    export function chordEntre(min, max) {
        const low = Math.ceil(Math.min(min, max));
        const high = Math.floor(Math.max(min, max));

        return Math.floor(Math.random() * (high - low + 1)) + low;
    }

    export function chordLlamar(receiver, nombre, nativo, ...args) {
        const metodo = typeof receiver[nombre] === 'function' ? nombre : nativo;

        if (typeof receiver[metodo] !== 'function') throw new TypeError(\`El valor no tiene ningún método '\${nombre}'\`);

        return receiver[metodo](...args);
    }

    export function chordTiene(receiver, value) {
        if (typeof receiver.tiene === 'function') return receiver.tiene(value);
        if (receiver instanceof Map || receiver instanceof Set) return receiver.has(value);

        return receiver.includes(value);
    }

    export function chordLimpiar(receiver) {
        if (typeof receiver.limpiar === 'function') return receiver.limpiar();
        if (receiver instanceof Map || receiver instanceof Set) return receiver.clear();

        return receiver.trim();
    }

    export function chordAgregar(receiver, ...args) {
        if (typeof receiver.agregar === 'function') return receiver.agregar(...args);
        if (receiver instanceof Set) return receiver.add(...args);

        return receiver.push(...args);
    }

    export function chordLongitud(receiver) {
        if (Object(receiver) === receiver && 'longitud' in receiver) return receiver.longitud;

        return receiver.length;
    }

    export function chordTamano(receiver) {
        if (Object(receiver) === receiver && 'tamano' in receiver) return receiver.tamano;

        return receiver.size;
    }

    export function chordRoles(receiver) {
        if (Array.isArray(receiver._roles) && receiver.roles && Array.isArray(receiver.roles.keys)) return receiver._roles;

        return receiver.roles;
    }

    export function chordEmbeds(receiver) {
        return receiver.embeds;
    }

    export function chordUrl(receiver) {
        return receiver.url;
    }

    // what "lanzar" throws: a text or a number becomes an Error, so "capturar" always reads its message
    export function chordError(value) {
        return value !== null && typeof value === 'object' ? value : new Error(String(value));
    }

    export function chordIterable(value) {
        if (Array.isArray(value) || typeof value === 'string' || value instanceof Set) return value;
        if (value instanceof Map) return value.keys();

        return Object.keys(value);
    }

    export function chordLimitar(value, min, max) {
        return Math.min(Math.max(value, Math.min(min, max)), Math.max(min, max));
    }

    export function chordDiaActual() {
        return Math.floor(Date.now() / 86400000);
    }

    // day 0 of 1970 was a Thursday: with 3 more days the weeks start on Monday
    export function chordSemanaActual() {
        return Math.floor((chordDiaActual() + 3) / 7);
    }

    export function chordFormatearNumero(value) {
        return Math.round(value * 100) / 100;
    }

    export function chordFormatearConPuntos(value) {
        if (value === null || value === undefined || value === '') return '';

        const number = Number(value);
        if (Number.isNaN(number)) return '';

        return chordFormatearNumero(number).toLocaleString('es-ES');
    }
`
};

/**
 * Names `runtimeHelpersModule` exports, read from its source, so adding a helper is writing its
 * function there. The core library's `transpile` of a helper-backed member (or function) is one
 * of these, so `RequiresRuntimeHelpersRule` knows which ones a file uses and imports only those.
 * They carry a `chord` prefix so they can't collide with a name the user declares (a program is
 * free to define its own `limitar`).
 * @type {ReadonlySet<string>}
 */
export const runtimeHelperNames: ReadonlySet<string> = new Set(
    [ ...runtimeHelpersModule.content.matchAll(/export (?:async )?function (\w+)/g) ].map(match => match[1])
);
