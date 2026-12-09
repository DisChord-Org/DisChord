import { File } from './File';

/**
 * The process' standard input, read whole.
 *
 * @class Stdin
 */
export class Stdin {
    /**
     * Reads standard input until it closes.
     *
     * @returns {Promise<string>} Everything received, decoded as UTF-8.
     */
    public static async read(): Promise<string> {
        const chunks: Buffer[] = [];

        for await (const chunk of process.stdin) {
            chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
        }

        return Buffer.concat(chunks).toString('utf-8');
    }

    /**
     * The file a `--stdin` check is about: the path `--stdin-filepath` names, with the content
     * read from standard input. The path need not exist yet (a buffer that was never saved), but
     * the directory it lives in must, so imports and the project can be resolved from it.
     *
     * @param {string} [filepath] - The path `--stdin-filepath` names.
     * @returns {Promise<File>}
     * @throws {Error} If the path is missing or does not name a `.chord` file.
     */
    public static async readAsFile(filepath?: string): Promise<File> {
        if (!filepath) throw new Error('--stdin necesita --stdin-filepath <ruta> con el archivo al que corresponde el código');

        const file = File.withContent(filepath, await Stdin.read());

        if (!file.hasExtension('.chord')) {
            throw new Error(`--stdin-filepath debe ser un archivo .chord: ${file}`);
        }

        return file;
    }
}
