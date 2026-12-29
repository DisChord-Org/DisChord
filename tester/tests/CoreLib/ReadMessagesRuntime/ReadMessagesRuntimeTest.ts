import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Test } from "../../../Test";
import { channelsModule, looseContextModule } from "../../../../src/dischord/corelib";
import { memberOf, OWNER_ID, overwritesOf } from "../RuntimeFakes";

/**
 * @class ReadMessagesRuntimeTest
 * @description Runs `leer mensajes`, and a `crear canal` done from a function outside every handler, against a
 * fake Seyfert client: whoever ran a command gets nothing through the bot that they could not do, and without
 * a context nothing is done at all.
 */
export class ReadMessagesRuntimeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Read Messages Runtime - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to read and act only through the barriers of whoever ran it';

    /**
     * Not a comparison with a snapshot: it executes the modules.
     * @override
     */
    protected override async run (): Promise<void> {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-read-messages-'));

        try {
            const load = async (name: string, content: string) => {
                const file = path.join(directory, `${name}.mjs`);
                fs.writeFileSync(file, content);

                return await import(pathToFileURL(file).href);
            };

            const { readMessages, createChannel } = await load('channels', channelsModule.content);
            const { runWithContext, contextFor } = await load('context', looseContextModule.content);

            await this.assertReading(readMessages);
            await this.assertLoose(createChannel, runWithContext, contextFor);
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    }

    private client (): any {
        const channels = [
            { id: '1', guildId: 'A', overwrites: overwritesOf('A', true) },
            { id: '2', guildId: 'A', overwrites: overwritesOf('A', false) },
            { id: '3', guildId: 'B', overwrites: overwritesOf('B', true) }
        ];
        // 250 messages, the newest first, as Discord gives them
        const all = Array.from({ length: 250 }, (_, index) => ({ id: String(1000 - index) }));

        return {
            cache: { overwrites: { raw: async (id: string) => channels.find(channel => channel.id === id)?.overwrites } },
            channels: { fetch: async (id: string) => channels.find(channel => channel.id === id) },
            guilds: { fetch: async () => ({ ownerId: OWNER_ID }) },
            messages: {
                list: async (_: string, { limit, before }: { limit: number; before?: string }) =>
                    all.filter(message => before === undefined || Number(message.id) < Number(before)).slice(0, limit)
            }
        };
    }

    private command (flags: string[]): any {
        return { member: memberOf('5', 'A', flags), guildId: 'A' };
    }

    private async expectRejection (action: () => Promise<unknown>, fragment: string, label: string): Promise<void> {
        try {
            await action();
        } catch (error) {
            if (String((error as Error).message).includes(fragment)) return;

            throw new Error(`${label}: expected the error to mention '${fragment}', got '${(error as Error).message}'`);
        }

        throw new Error(`${label}: expected a rejection, but it went through`);
    }

    private async assertReading (readMessages: any): Promise<void> {
        const cliente = this.client();
        const reader = { cliente, contexto: this.command([ 'ViewChannel', 'ReadMessageHistory' ]) };

        const found = await readMessages(reader, '1', 150, 'A');
        if (found.length !== 150 || found[0].id !== '851' || found[149].id !== '1000') throw new Error('Expected the last 150, oldest first');

        const all = await readMessages({ cliente }, '1', 1000, 'A');
        if (all.length !== 250) throw new Error(`Expected every message there is, got ${all.length}`);

        await this.expectRejection(() => readMessages(reader, '2', undefined, 'A'), 'no puede ver ese canal', 'hidden channel');
        await this.expectRejection(() => readMessages({ cliente, contexto: this.command([ 'ViewChannel' ]) }, '1', undefined, 'A'), 'no puede leer el historial', 'without history');
        await this.expectRejection(() => readMessages(reader, '3', undefined, 'A'), 'no pertenece al servidor', 'another server, command');
        await this.expectRejection(() => readMessages({ cliente }, '3', undefined, 'A'), 'no pertenece al servidor', 'another server, event');
        await this.expectRejection(() => readMessages({ cliente }, '1', 1001, 'A'), "'limite'", 'too many');
    }

    private async assertLoose (createChannel: any, runWithContext: any, contextFor: any): Promise<void> {
        const loose = () => createChannel(contextFor([ 'canalCreado' ]), contextFor().servidor, { name: 'x' });
        const cliente = this.client();

        await this.expectRejection(async () => loose(), 'necesita que la llame', 'no context');
        await this.expectRejection(() => runWithContext({ cliente, contexto: this.command([ 'ViewChannel' ]), servidor: 'A' }, loose), 'Gestionar canales', 'invoker without the permission');
        await this.expectRejection(() => runWithContext({ cliente, evento: 'canalCreado', servidor: 'A' }, loose), 'a sí mismo', 'the event it sets off');
    }
}
