import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Test } from "../../../Test";
import { corelib as chordCorelib } from "../../../../src/chord/corelib/corelib.data";
import { embedExtensionsModule, embedPropertyNames } from "../../../../src/dischord/corelib";

/**
 * @class EmbedExtensionsTest
 * @description Runs the shared module that gives message embeds their own Spanish properties (`titulo`,
 * `descripcion`, `imagen`, `miniatura`) against a stand-in for Seyfert's `InMessageEmbed`, since `seyfert`
 * is not installed in this repository, and checks that it does not hide Seyfert's own `url` getter.
 */
export class EmbedExtensionsTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Embed Extensions - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to read the Spanish fields of an embed over Seyfert embed data without hiding its url';

    /**
     * Not a comparison with a snapshot: it executes the module.
     * @override
     */
    protected override async run (): Promise<void> {
        const chordMembers = new Set(Object.values<{ methods: object; properties?: object }>(chordCorelib.classes).flatMap(entry => [ ...Object.keys(entry.methods), ...Object.keys(entry.properties ?? {}) ]));
        const clashing = Object.keys(embedPropertyNames).filter(name => chordMembers.has(name));

        if (clashing.length > 0) throw new Error(`Embed properties named like a core library member: ${clashing.join(', ')}`);
        if ('url' in embedPropertyNames) throw new Error("'url' reads the same in both languages and must have no getter");

        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-embed-extensions-'));

        try {
            const stub = path.join(directory, 'node_modules', 'seyfert');
            fs.mkdirSync(stub, { recursive: true });
            fs.writeFileSync(path.join(stub, 'package.json'), JSON.stringify({ name: 'seyfert', type: 'module', main: 'index.js' }));
            fs.writeFileSync(path.join(stub, 'index.js'), `
                export class InMessageEmbed {
                    constructor (data) { this.data = data; }
                    get title () { return this.data.title; }
                    get description () { return this.data.description; }
                    get url () { return this.data.url; }
                    get image () { return this.data.image ? { url: this.data.image.url } : undefined; }
                    get thumbnail () { return this.data.thumbnail ? { url: this.data.thumbnail.url } : undefined; }
                }
            `);

            const file = path.join(directory, 'embedExtensions.mjs');
            fs.writeFileSync(file, embedExtensionsModule.content);
            await import(pathToFileURL(file).href);

            const { InMessageEmbed } = await import(pathToFileURL(path.join(stub, 'index.js')).href);
            const make = (data: any) => new InMessageEmbed(data) as any;

            const embed = make({
                title: 'Aviso',
                description: 'Un embed de prueba',
                url: 'https://example.com',
                image: { url: 'https://example.com/image.png' },
                thumbnail: { url: 'https://example.com/thumb.png' }
            });

            this.expectEqual(embed.titulo, 'Aviso', 'titulo');
            this.expectEqual(embed.descripcion, 'Un embed de prueba', 'descripcion');
            this.expectEqual(embed.url, 'https://example.com', 'url remains native');
            this.expectEqual(embed.imagen, 'https://example.com/image.png', 'imagen');
            this.expectEqual(embed.miniatura, 'https://example.com/thumb.png', 'miniatura');

            const empty = make({ title: 'Solo título' });
            this.expectEqual(empty.titulo, 'Solo título', 'titulo only');
            this.expectEqual(empty.descripcion, undefined, 'descripcion missing');
            this.expectEqual(empty.url, undefined, 'url missing');
            this.expectEqual(empty.imagen, undefined, 'imagen missing');
            this.expectEqual(empty.miniatura, undefined, 'miniatura missing');
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    }

    private expectEqual (actual: unknown, expected: unknown, label: string): void {
        if (actual !== expected) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`);
    }
}
