import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Test } from "../../../Test";
import { createMessageModule } from "../../../../src/dischord/corelib";

/**
 * @class CreateMessageRuntimeTest
 * @description Runs the shared `createMessage` module against fake Seyfert contexts, since `seyfert` is not
 * installed in this repository. The fakes copy what Seyfert's `CommandContext`, `ComponentContext` and
 * `Interaction` do (a second answer to an interaction throws, editing the answer edits `@original`, a prefix
 * `deferReply` writes "Thinking...", a prefix `write` replies only while there is no response yet). Two
 * `enviar mensaje` in one run have to be two messages: the first answers and the second is a new one, and
 * each returned message deletes only itself.
 */
export class CreateMessageRuntimeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Create Message Runtime - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to answer with the first message of a run and send the rest as new messages';

    private createMessage: any;

    /**
     * Not a comparison with a snapshot: it executes the module.
     * @override
     */
    protected override async run (): Promise<void> {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-create-message-'));

        try {
            const file = path.join(directory, 'createMessage.mjs');
            fs.writeFileSync(file, createMessageModule.content);
            this.createMessage = (await import(pathToFileURL(file).href)).createMessage;

            await this.slash(false);
            await this.slash(true);
            await this.slashAlreadyAnswered();
            await this.slashAlreadyDeferred();
            await this.prefix(false);
            await this.prefix(true);
            await this.prefixAlreadyDeferred();
            await this.atOnce();
            await this.component();
            await this.event();
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    }

    /** A channel: its messages by id, in the order they were posted, and the ids deleted. */
    private channel (): any {
        let next = 1;
        const messages = new Map<string, string>();
        const deleted: string[] = [];

        const post = (content: string): any => {
            const id = String(next++);
            messages.set(id, content);

            return this.message(id, messages, deleted);
        };

        return { messages, deleted, post, contents: () => [ ...messages.values() ] };
    }

    private message (id: string, messages: Map<string, string>, deleted: string[]): any {
        return {
            id,
            get content () { return messages.get(id); },
            delete: async () => { messages.delete(id); deleted.push(id); }
        };
    }

    /** `Interaction`: one answer only, `@original` is what it answered with, follow-ups are new messages. */
    private interaction (channel: any, http = false): any {
        let original: any;

        const interaction: any = {
            replied: false,
            deferred: false,
            reply: async (content: string) => {
                if (interaction.replied) throw new Error('INTERACTION_ALREADY_REPLIED');
                interaction.replied = true;
                original = channel.post(content);
                // in HTTP mode Seyfert answers through `__reply` and gives nothing back
                return http ? undefined : original;
            },
            deferReply: () => {
                interaction.deferred = true;
                return interaction.reply('Bot is thinking...');
            },
            write: (body: any) => interaction.reply(body.content),
            editResponse: async (body: any) => {
                if (!original || !channel.messages.has(original.id)) throw new Error('Unknown Message');
                channel.messages.set(original.id, body.content);

                return original;
            },
            editOrReply: async (body: any) => interaction.replied ? interaction.editResponse(body) : interaction.write(body),
            followup: async (body: any) => channel.post(body.content)
        };

        return interaction;
    }

    /** `CommandContext` of a slash command: every method goes to the interaction, `deferred` is only for prefix. */
    private slashContext (channel: any, http = false): any {
        const interaction = this.interaction(channel, http);

        return {
            interaction,
            get deferred () { return false; },
            deferReply: () => interaction.deferReply(),
            write: (body: any) => interaction.write(body),
            editOrReply: (body: any) => interaction.editOrReply(body)
        };
    }

    /** `CommandContext` of a prefix command, as `chatcontext.js` writes it. */
    private prefixContext (channel: any, replies: boolean): any {
        const message = {
            reply: async (body: any) => channel.post(`reply: ${body.content}`),
            write: async (body: any) => channel.post(body.content)
        };

        const context: any = {
            message,
            messageResponse: undefined,
            __deferred: false,
            get deferred () { return context.__deferred; },
            write: async (body: any) => {
                return (context.messageResponse = await message[!context.messageResponse && replies ? 'reply' : 'write'](body));
            },
            deferReply: async () => {
                context.__deferred = true;
                return (context.messageResponse = await message[replies ? 'reply' : 'write']({ content: 'Thinking...' }));
            },
            editResponse: async (body: any) => {
                channel.messages.set(context.messageResponse.id, body.content);
                return context.messageResponse;
            },
            editOrReply: (body: any) => context.messageResponse ? context.editResponse(body) : context.write(body)
        };

        return context;
    }

    private send (ctx: any, content: string, interactionContext: any = null): Promise<any> {
        return this.createMessage(undefined, { content }, interactionContext, ctx);
    }

    private expect (actual: unknown, expected: unknown, label: string): void {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }

    /** Both messages are kept, they are distinct, and deleting the first leaves the second. */
    private async twoMessages (channel: any, first: any, second: any, expected: string[], label: string): Promise<void> {
        this.expect(channel.contents(), expected, `${label}: the channel after two messages`);
        this.expect([ first.content, second.content ], expected.slice(-2), `${label}: what each returned message holds`);

        if (first.id === second.id) throw new Error(`${label}: both messages are the same one`);

        await first.delete();
        this.expect(channel.deleted, [ first.id ], `${label}: deleting the first one`);
        this.expect(channel.messages.has(second.id), true, `${label}: the second one is still there`);
    }

    // a slash command: the first one answers (deferred and edited), the second is a follow-up
    private async slash (http: boolean): Promise<void> {
        const channel = this.channel();
        const ctx = { cliente: {}, contexto: this.slashContext(channel, http) };

        const first = await this.send(ctx, 'uno');
        const second = await this.send(ctx, 2 as any);

        await this.twoMessages(channel, first, second, [ 'uno', '2' ], http ? 'slash over HTTP' : 'slash');
    }

    // the code answered the interaction with a message of its own: both are follow-ups
    private async slashAlreadyAnswered (): Promise<void> {
        const channel = this.channel();
        const contexto = this.slashContext(channel);
        await contexto.write({ content: 'antes' });

        const first = await this.send({ cliente: {}, contexto }, 'uno');
        const second = await this.send({ cliente: {}, contexto }, 'dos');

        await this.twoMessages(channel, first, second, [ 'antes', 'uno', 'dos' ], 'slash already answered');
    }

    // the code deferred the interaction: the first one takes the place of the placeholder
    private async slashAlreadyDeferred (): Promise<void> {
        const channel = this.channel();
        const contexto = this.slashContext(channel);
        await contexto.deferReply();

        const first = await this.send({ cliente: {}, contexto }, 'uno');
        const second = await this.send({ cliente: {}, contexto }, 'dos');

        await this.twoMessages(channel, first, second, [ 'uno', 'dos' ], 'slash already deferred');
    }

    // a prefix command: no "Thinking...", the first one replies as the config says and the second is written
    private async prefix (replies: boolean): Promise<void> {
        const channel = this.channel();
        const ctx = { cliente: {}, contexto: this.prefixContext(channel, replies) };

        const first = await this.send(ctx, 'uno');
        const second = await this.send(ctx, 'dos');

        await this.twoMessages(channel, first, second, [ replies ? 'reply: uno' : 'uno', 'dos' ], replies ? 'prefix replying' : 'prefix');
    }

    // the code deferred a prefix command: the first one edits "Thinking..."
    private async prefixAlreadyDeferred (): Promise<void> {
        const channel = this.channel();
        const contexto = this.prefixContext(channel, false);
        await contexto.deferReply();

        const first = await this.send({ cliente: {}, contexto }, 'uno');
        const second = await this.send({ cliente: {}, contexto }, 'dos');

        await this.twoMessages(channel, first, second, [ 'uno', 'dos' ], 'prefix already deferred');
    }

    // two messages sent at once still answer once
    private async atOnce (): Promise<void> {
        const slash = this.channel();
        const slashCtx = { cliente: {}, contexto: this.slashContext(slash) };
        const [ slashFirst, slashSecond ] = await Promise.all([ this.send(slashCtx, 'uno'), this.send(slashCtx, 'dos') ]);
        await this.twoMessages(slash, slashFirst, slashSecond, [ 'uno', 'dos' ], 'slash at once');

        const prefix = this.channel();
        const prefixCtx = { cliente: {}, contexto: this.prefixContext(prefix, false) };
        const [ prefixFirst, prefixSecond ] = await Promise.all([ this.send(prefixCtx, 'uno'), this.send(prefixCtx, 'dos') ]);
        await this.twoMessages(prefix, prefixFirst, prefixSecond, [ 'uno', 'dos' ], 'prefix at once');
    }

    // a component interaction given as the context to reply in
    private async component (): Promise<void> {
        const channel = this.channel();
        const component = this.slashContext(channel);
        const ctx = { cliente: {}, contexto: this.prefixContext(this.channel(), false) };

        const first = await this.send(ctx, 'uno', component);
        const second = await this.send(ctx, 'dos', component);

        await this.twoMessages(channel, first, second, [ 'uno', 'dos' ], 'component');
    }

    // an event writes every message to the channel of its message
    private async event (): Promise<void> {
        const channel = this.channel();
        const mensaje = { write: async (body: any) => channel.post(body.content) };
        const ctx = { cliente: {}, mensaje };

        const first = await this.send(ctx, 'uno');
        const second = await this.send(ctx, 'dos');

        await this.twoMessages(channel, first, second, [ 'uno', 'dos' ], 'event');
    }
}
