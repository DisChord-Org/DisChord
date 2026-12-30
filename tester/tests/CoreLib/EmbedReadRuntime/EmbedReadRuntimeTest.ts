import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Test } from "../../../Test";
import { runtimeHelpersModule } from "../../../../src/chord/corelib";

type EmbedHelpers = {
    chordEmbeds: (receiver: any) => unknown;
    chordUrl: (receiver: any) => unknown;
};

/**
 * @class EmbedReadRuntimeTest
 * @description Runs `chordEmbeds` and `chordUrl`: they read the fields of a message and an embed, and keep the own fields of a plain object.
 */
export class EmbedReadRuntimeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Embed Read Runtime - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to read embeds and url at run time and keep plain object fields';

    /**
     * Not a comparison with a snapshot: it executes the runtime helpers.
     * @override
     */
    protected override async run (): Promise<void> {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-embed-read-'));

        try {
            const file = path.join(directory, 'runtimeHelpers.mjs');
            fs.writeFileSync(file, runtimeHelpersModule.content);
            const { chordEmbeds, chordUrl } = await import(pathToFileURL(file).href) as EmbedHelpers;

            const embeds = [ { url: 'https://example.com' } ];
            const message = { embeds };
            if (chordEmbeds(message) !== embeds) throw new Error('chordEmbeds(message) did not return its embeds');

            const plain = { embeds: [ 'a' ] };
            if (chordEmbeds(plain) !== plain.embeds) throw new Error('chordEmbeds(plain) did not keep the object own embeds field');

            const embed = { get url () { return 'https://example.com/embed'; } };
            if (chordUrl(embed) !== 'https://example.com/embed') throw new Error('chordUrl(embed) did not read its url');

            const object = { url: 'https://example.com/other' };
            if (chordUrl(object) !== object.url) throw new Error('chordUrl(object) did not keep the object own url field');
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    }
}
