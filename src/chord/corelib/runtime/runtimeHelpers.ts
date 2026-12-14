import { SharedModule } from "../../model/SharedModule";

/**
 * The helper a `para` that is not over a `rango` walks through (see `LoopVisitor`).
 */
export const iterableHelper = 'chordIterable';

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
 * `chordLongitud`/`chordTamano` for reading `longitud`/`tamano`, see `CoreLibDispatch.resolveUnknownPropertyDispatch`; and
 * `chordIterable`, which picks what a `para` walks, see `LoopVisitor`), each
 * falling back, when the receiver is neither a core library value nor a list/string, to its own method
 * of the original name if it has one, and else to the native JavaScript member the name has always
 * been emitted as (`includes`, `trim`, `push`). Written once to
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

    export function chordTiene(receiver, value) {
        if (receiver instanceof Map || receiver instanceof Set) return receiver.has(value);
        if (typeof receiver === 'string' || Array.isArray(receiver)) return receiver.includes(value);

        if (typeof receiver.tiene === 'function') return receiver.tiene(value);

        return receiver.includes(value);
    }

    export function chordLimpiar(receiver) {
        if (receiver instanceof Map || receiver instanceof Set) return receiver.clear();
        if (typeof receiver === 'string') return receiver.trim();

        if (typeof receiver.limpiar === 'function') return receiver.limpiar();

        return receiver.trim();
    }

    export function chordAgregar(receiver, ...args) {
        if (receiver instanceof Set) return receiver.add(...args);
        if (Array.isArray(receiver)) return receiver.push(...args);

        if (typeof receiver.agregar === 'function') return receiver.agregar(...args);

        return receiver.push(...args);
    }

    export function chordLongitud(receiver) {
        if (typeof receiver === 'string' || Array.isArray(receiver)) return receiver.length;
        if (typeof receiver === 'object' && receiver !== null && 'longitud' in receiver) return receiver.longitud;

        return receiver.length;
    }

    export function chordTamano(receiver) {
        if (receiver instanceof Map || receiver instanceof Set) return receiver.size;
        if (typeof receiver === 'object' && receiver !== null && 'tamano' in receiver) return receiver.tamano;

        return receiver.size;
    }

    export function chordIterable(value) {
        if (Array.isArray(value) || typeof value === 'string' || value instanceof Set) return value;
        if (value instanceof Map) return value.keys();

        return Object.keys(value);
    }

    export function chordLimitar(value, min, max) {
        return Math.min(Math.max(value, Math.min(min, max)), Math.max(min, max));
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
