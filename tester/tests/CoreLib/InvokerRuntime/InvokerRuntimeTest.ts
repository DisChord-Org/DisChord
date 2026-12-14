import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Test } from "../../../Test";
import { channelsModule, moderationModule } from "../../../../src/dischord/corelib";
import { bitOf, memberOf, OWNER_ID, permissionsOf } from "../RuntimeFakes";

const VIEW = String(bitOf('ViewChannel'));

/**
 * @class InvokerRuntimeTest
 * @description Runs the `channels` and `moderation` modules against a fake Seyfert client to check
 * what they take as the permissions of whoever ran a command: those of their roles in the whole server,
 * never the `permissions` an interaction carries (computed in the channel it ran in, overwrites
 * included); the owner of the server and `Administrator` have them all and a member in timeout none;
 * a channel is visible as Discord computes it from those and its overwrites. And edits and deletions
 * name the server of the channel to Seyfert, which otherwise files it under `'@me'` in its cache.
 */
export class InvokerRuntimeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Invoker Runtime - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to judge whoever ran a command by their permissions in the whole server and name the server of a channel edited or deleted';

    private directory = '';
    private loaded = 0;

    /**
     * Not a comparison with a snapshot: it executes the modules.
     * @override
     */
    protected override async run (): Promise<void> {
        this.directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-invoker-'));

        try {
            await this.assertOverwriteDoesNotAuthorize();
            await this.assertOwner();
            await this.assertAdministratorAndTimeout();
            await this.assertVisibility();
            await this.assertOverwritesFromDiscord();
            await this.assertGuildOfEditAndDelete();
        } finally {
            fs.rmSync(this.directory, { recursive: true, force: true });
        }
    }

    /** A fresh instance of a module, so its quota counters start empty. */
    private async load (content: string): Promise<any> {
        const file = path.join(this.directory, `module-${this.loaded++}.mjs`);
        fs.writeFileSync(file, content);

        return await import(pathToFileURL(file).href);
    }

    /** A client of the server 11, whose channels carry their overwrites in the cache unless `cached` is false. */
    private client (channels: any[], calls: string[] = [], options: { ownerId?: string; cached?: boolean } = {}): any {
        const find = (id: string) => channels.find(channel => channel.id === id);

        return {
            botId: '900',
            cache: {
                guilds: { count: async () => 1 },
                overwrites: options.cached === false ? undefined : { raw: async (id: string) => find(id)?.overwrites }
            },
            proxy: { guilds: (guildId: string) => ({ channels: { get: async () => {
                calls.push(`discord ${guildId}`);
                return channels.map(channel => ({ id: channel.id, guild_id: channel.guildId, permission_overwrites: channel.overwrites }));
            } } }) },
            guilds: {
                fetch: async () => ({ ownerId: 'ownerId' in options ? options.ownerId : OWNER_ID }),
                channels: {
                    create: async (guildId: string) => { calls.push(`create ${guildId}`); return { id: 'new' }; },
                    list: async (guildId: string) => channels.filter(channel => channel.guildId === guildId)
                }
            },
            channels: {
                fetch: async (id: string) => find(id),
                edit: async (id: string, _body: any, options: any) => { calls.push(`edit ${id} ${JSON.stringify(options)}`); return { id }; },
                delete: async (id: string, options: any) => { calls.push(`delete ${id} ${JSON.stringify(options)}`); return { id }; }
            },
            members: { fetch: async () => { throw { metadata: { status: 404 } }; }, kick: async (...args: any[]) => { calls.push(`kick ${args[1]}`); } },
            bans: { create: async (...args: any[]) => { calls.push(`ban ${args[1]}`); } }
        };
    }

    private command (member: any, guildId = '11'): any {
        return { member, author: { id: member.id }, guildId, command: { name: 'prueba' } };
    }

    private async expectRejection (action: () => Promise<unknown>, fragment: string, label: string): Promise<void> {
        try {
            await action();
        } catch (error) {
            if (!String((error as Error).message).includes(fragment)) {
                throw new Error(`${label}: expected the error to mention '${fragment}', got '${(error as Error).message}'`);
            }

            return;
        }

        throw new Error(`${label}: expected a rejection, but the action went through`);
    }

    // a slash command run in a channel whose overwrite gives ManageChannels: Discord sends it in member.permissions
    private async assertOverwriteDoesNotAuthorize (): Promise<void> {
        const channels = await this.load(channelsModule.content);
        const moderation = await this.load(moderationModule.content);
        const calls: string[] = [];
        const cliente = this.client([ { id: '21', guildId: '11', overwrites: [] } ], calls);
        const alice = memberOf('200', '11', [ 'ViewChannel' ], { permissions: permissionsOf([ 'ViewChannel', 'ManageChannels', 'BanMembers' ]) });
        const ctx = { cliente, contexto: this.command(alice) };

        await this.expectRejection(() => channels.createChannel(ctx, '11', { name: 'x' }), "'Gestionar canales'", 'create with ManageChannels from an overwrite');
        await this.expectRejection(() => channels.editChannel(ctx, '21', { name: 'x' }, 'r', '11'), "'Gestionar canales'", 'edit with ManageChannels from an overwrite');
        await this.expectRejection(() => channels.deleteChannel(ctx, '21', 'r', '11'), "'Gestionar canales'", 'delete with ManageChannels from an overwrite');
        await this.expectRejection(() => moderation.banMember(ctx, '300', '11', 'spam'), "'Banear miembros'", 'ban with BanMembers the interaction carries');

        if (calls.length !== 0) throw new Error(`A refused action reached Discord: ${calls.join(', ')}`);
    }

    // the owner of the server needs no role, in a prefix command (no member.permissions) or a slash one
    private async assertOwner (): Promise<void> {
        const channels = await this.load(channelsModule.content);
        const moderation = await this.load(moderationModule.content);
        const calls: string[] = [];
        const hidden = [ { id: '11', type: 0, allow: '0', deny: VIEW } ];
        const cliente = this.client([ { id: '21', guildId: '11', overwrites: hidden } ], calls, { ownerId: '0100' });
        const prefix = { cliente, contexto: this.command(memberOf('100', '11', [])) };
        const slash = { cliente, contexto: this.command(memberOf('100', '11', [], { permissions: permissionsOf([]) })) };

        await channels.createChannel(prefix, '11', { name: 'x' });
        await channels.editChannel(slash, '21', { name: 'x' }, 'r', '11');
        await moderation.kickMember(prefix, '300', '11', 'spam');

        const listed = await channels.listChannels(prefix, '11', {});
        if (listed.length !== 1) throw new Error('The owner could not see a channel hidden from @everyone');

        await channels.deleteChannel(slash, '21', 'r', '11');

        // a server whose owner can not be told grants nothing on that account
        const unknown = this.client([], [], { ownerId: undefined });
        await this.expectRejection(() => channels.createChannel({ cliente: unknown, contexto: this.command(memberOf('100', '11', [])) }, '11', { name: 'x' }), "'Gestionar canales'", 'no owner known');
    }

    private async assertAdministratorAndTimeout (): Promise<void> {
        const channels = await this.load(channelsModule.content);
        const hidden = [ { id: '11', type: 0, allow: '0', deny: VIEW } ];
        const cliente = this.client([ { id: '21', guildId: '11', overwrites: hidden } ]);

        const admin = { cliente, contexto: this.command(memberOf('200', '11', [ 'Administrator' ])) };
        await channels.createChannel(admin, '11', { name: 'x' });
        if ((await channels.listChannels(admin, '11', {})).length !== 1) throw new Error('Administrator could not see a channel hidden from @everyone');

        // in timeout Discord leaves a member no permission to lend the bot
        const until = (offset: number) => memberOf('200', '11', [ 'ManageChannels' ], { communicationDisabledUntilTimestamp: Date.now() + offset });
        await this.expectRejection(() => channels.createChannel({ cliente, contexto: this.command(until(60_000)) }, '11', { name: 'x' }), 'aislado temporalmente', 'a member in timeout');
        await channels.createChannel({ cliente, contexto: this.command(until(-60_000)) }, '11', { name: 'x' });
    }

    // @everyone, then the roles all together, then the member, from the permissions of the server
    private async assertVisibility (): Promise<void> {
        const channels = await this.load(channelsModule.content);
        const overwrite = (id: string, type: number, allow: string, deny: string) => ({ id, type, allow, deny });
        const cliente = this.client([
            { id: 'lobby', guildId: '11', overwrites: [ overwrite('11', 0, VIEW, '0') ] },
            { id: 'staff', guildId: '11', overwrites: [] },
            { id: 'team', guildId: '11', overwrites: [ overwrite('11', 0, '0', VIEW), overwrite('51', 0, VIEW, '0') ] },
            { id: 'roles-together', guildId: '11', overwrites: [ overwrite('52', 0, '0', VIEW), overwrite('51', 0, VIEW, '0') ] },
            { id: 'not-me', guildId: '11', overwrites: [ overwrite('51', 0, VIEW, '0'), overwrite('0200', 1, '0', VIEW) ] },
            { id: 'not-my-role', guildId: '11', overwrites: [ overwrite('11', 0, VIEW, '0'), overwrite('53', 0, '0', VIEW) ] }
        ]);

        // a gated server: no ViewChannel from the roles, but the interaction was run in #lobby
        const member = memberOf('200', '11', [], { permissions: permissionsOf([ 'ViewChannel' ]) });
        member.roles.keys = [ '11', '51', '52' ];

        const ctx = { cliente, contexto: this.command(member) };
        const seen = (await channels.listChannels(ctx, '11', {})).map((channel: any) => channel.id).sort().join(',');

        if (seen !== 'lobby,not-my-role,roles-together,team') throw new Error(`The visible channels were computed wrong: ${seen}`);

        await this.expectRejection(() => channels.getChannel(ctx, 'staff', '11'), 'No hay ningún canal', 'a channel only the roles of the server could open');
    }

    // with the cache of overwrites off, Discord is asked once per call; what it does not know is not visible
    private async assertOverwritesFromDiscord (): Promise<void> {
        const channels = await this.load(channelsModule.content);
        const calls: string[] = [];
        const cliente = this.client([
            { id: 'a', guildId: '11', overwrites: [] },
            { id: 'b', guildId: '11', overwrites: [ { id: '11', type: 0, allow: '0', deny: VIEW } ] },
            { id: 'c', guildId: '11', overwrites: [] }
        ], calls, { cached: false });
        const ctx = { cliente, contexto: this.command(memberOf('200', '11', [ 'ViewChannel' ])) };

        const seen = (await channels.listChannels(ctx, '11', {})).map((channel: any) => channel.id).sort().join(',');

        if (seen !== 'a,c') throw new Error(`The overwrites from Discord were not applied: ${seen}`);
        if (calls.length !== 1) throw new Error(`Discord should be asked once for the call, it was asked ${calls.length} times`);

        const unknown = { ...cliente, channels: { fetch: async (id: string) => ({ id, guildId: '11' }) }, proxy: { guilds: () => ({ channels: { get: async () => [] } }) } };
        await this.expectRejection(() => channels.getChannel({ cliente: unknown, contexto: ctx.contexto }, 'ghost', '11'), 'No hay ningún canal', 'a channel Discord does not list');
    }

    private async assertGuildOfEditAndDelete (): Promise<void> {
        const channels = await this.load(channelsModule.content);
        const calls: string[] = [];
        const cliente = this.client([ { id: '21', guildId: '011', overwrites: [] }, { id: '22', guildId: '11', overwrites: [] }, { id: 'dm', overwrites: [] } ], calls);
        const ctx = { cliente, contexto: this.command(memberOf('200', '11', [ 'ManageChannels', 'ViewChannel' ])) };

        await channels.editChannel(ctx, '21', { name: 'x' }, 'r', '11');
        await channels.deleteChannel(ctx, '22', 'r', undefined);
        await channels.deleteChannel({ cliente }, 'dm', 'r', undefined);

        const options = calls.map(call => JSON.parse(call.slice(call.indexOf('{'))));

        if (options[0].guildId !== '11') throw new Error(`An edit did not name the canonical server: ${calls[0]}`);
        if (options[1].guildId !== '11') throw new Error(`A deletion did not name the server: ${calls[1]}`);
        if ('guildId' in options[2]) throw new Error(`A channel of no server got one: ${calls[2]}`);
        if (!options.every(option => typeof option.reason === 'string')) throw new Error(`The reason was lost: ${calls.join(', ')}`);
    }
}
