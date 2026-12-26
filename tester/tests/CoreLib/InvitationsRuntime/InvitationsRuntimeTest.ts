import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Test } from "../../../Test";
import { invitationsModule } from "../../../../src/dischord/corelib";
import { memberOf, overwritesOf } from "../RuntimeFakes";

/**
 * @class InvitationsRuntimeTest
 * @description Runs the shared invitations module against a fake client: the permission of whoever runs
 * the command, the server of the channel and of the invitation, the ranges and the quota. No refused
 * case may create or delete anything.
 */
export class InvitationsRuntimeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Invitations Runtime - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to refuse every invitation action that skips a barrier before writing';

    private file = '';
    private loads = 0;

    /**
     * Not a comparison with a snapshot: it executes the module.
     * @override
     */
    protected override async run (): Promise<void> {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-invitations-'));

        try {
            this.file = path.join(directory, 'invitations.mjs');
            fs.writeFileSync(this.file, invitationsModule.content);

            await this.creation();
            await this.listing();
            await this.deletion();
            await this.quota();
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    }

    /** A fresh copy of the module, so the quota of one case does not count in another. */
    private async load (): Promise<any> {
        return await import(`${pathToFileURL(this.file).href}?v=${this.loads++}`);
    }

    // the server '11', owned by '100': channel '501' visible, '502' hidden from everyone, '601' of server '12'
    private world (): any {
        const writes: any[] = [];
        const channels: Record<string, any> = { '501': { id: '501', guildId: '11' }, '502': { id: '502', guildId: '11' }, '601': { id: '601', guildId: '12' } };
        const invites: Record<string, string> = { own: '11', foreign: '12' };

        const client: any = {
            cache: { guilds: { count: async () => 1 }, overwrites: { raw: async (id: string) => overwritesOf('11', id !== '502') } },
            guilds: { fetch: async () => ({ ownerId: '100' }) },
            channels: { fetch: async (id: string) => channels[id] },
            proxy: {
                channels: (channelId: string) => ({ invites: { post: async (args: any) => { writes.push([ 'create', channelId, args.body, args.reason ]); return { code: 'new', channel: { id: channelId }, max_uses: args.body.max_uses }; } } }),
                guilds: () => ({ invites: { get: async () => [ { code: 'own', channel: { id: '501' } } ] } }),
                invites: (code: string) => ({
                    get: async () => ({ guild: { id: invites[code] } }),
                    delete: async (args: any) => { writes.push([ 'delete', code, args.reason ]); }
                })
            }
        };

        return { client, writes };
    }

    private command (client: any, flags: string[]): any {
        const member = memberOf('200', '11', flags);

        return { cliente: client, contexto: { member, author: { id: '200' }, guildId: '11', command: { name: 'invitar' } } };
    }

    private async refused (action: () => Promise<unknown>, writes: any[], label: string, expected: string): Promise<void> {
        let message = '';
        const before = writes.length;

        try {
            await action();
        } catch (error) {
            message = error instanceof Error ? error.message : String(error);
        }

        if (!message.includes(expected)) throw new Error(`${label}: expected '${expected}', got '${message}'`);
        if (writes.length !== before) throw new Error(`${label}: the client was written to after refusing it`);
    }

    private expect (actual: unknown, expected: unknown, label: string): void {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }

    private async creation (): Promise<void> {
        const { createInvite } = await this.load();
        const { client, writes } = this.world();
        const inviter = this.command(client, [ 'CreateInstantInvite', 'ViewChannel' ]);

        await this.refused(() => createInvite(this.command(client, [ 'ViewChannel' ]), '501', {}, undefined, '11'), writes, 'create without permission', "'Crear invitación'");
        await this.refused(() => createInvite(inviter, '601', {}, undefined, '11'), writes, 'channel of another server', 'no pertenece al servidor');
        await this.refused(() => createInvite(inviter, '502', {}, undefined, '11'), writes, 'hidden channel', 'no puede ver ese canal');
        await this.refused(() => createInvite(inviter, '501', { max_uses: Promise.resolve(500) }, undefined, '11'), writes, 'uses out of range', "'usosMaximos'");
        await this.refused(() => createInvite(inviter, '501', { max_age: -1 }, undefined, '11'), writes, 'negative duration', "'duracion'");

        const made = await createInvite(inviter, '501', { max_uses: 3 }, 'bienvenida', '11');

        this.expect([ made.codigo, made.enlace, made.usosMaximos ], [ 'new', 'https://discord.gg/new', 3 ], 'the invitation given back');
        this.expect(writes, [ [ 'create', '501', { max_uses: 3 }, '[DisChord] comando invitar por 200: bienvenida' ] ], 'the call');
    }

    private async listing (): Promise<void> {
        const { listInvites } = await this.load();
        const { client, writes } = this.world();

        await this.refused(() => listInvites(this.command(client, [ 'CreateInstantInvite' ]), '11'), writes, 'list without permission', "'Gestionar servidor'");
        await this.refused(() => listInvites(this.command(client, [ 'ManageGuild' ]), '12'), writes, 'list another server', 'no es el del contexto');

        this.expect((await listInvites(this.command(client, [ 'ManageGuild' ]), '11')).map((invite: any) => invite.codigo), [ 'own' ], 'the list');
    }

    private async deletion (): Promise<void> {
        const { deleteInvite } = await this.load();
        const { client, writes } = this.world();
        const manager = this.command(client, [ 'ManageGuild' ]);

        await this.refused(() => deleteInvite(this.command(client, []), 'own', '11', 'x'), writes, 'delete without permission', "'Gestionar servidor'");
        await this.refused(() => deleteInvite(manager, 'foreign', '11', 'x'), writes, 'invitation of another server', 'no es de este servidor');
        await this.refused(() => deleteInvite(manager, 'https://discord.gg/own', '11', 'x'), writes, 'a full link', 'no el enlace');
        await this.refused(() => deleteInvite(manager, 'own/../x', '11', 'x'), writes, 'a path', 'no el enlace');
        await this.refused(() => deleteInvite(manager, 'own', '11', ' '), writes, 'blank reason', 'Falta la razón');

        await deleteInvite(manager, { codigo: 'own' }, '11', 'vieja');
        this.expect(writes, [ [ 'delete', 'own', '[DisChord] comando invitar por 200: vieja' ] ], 'the deletion');
    }

    private async quota (): Promise<void> {
        const { createInvite, deleteInvite } = await this.load();
        const { client, writes } = this.world();
        const event = { cliente: client };

        // a refused call does not use the quota
        await this.refused(() => createInvite(event, '501', { max_uses: 500 }, undefined, '11'), writes, 'out of range', "'usosMaximos'");
        await this.refused(() => deleteInvite(event, 'foreign', '11', 'x'), writes, 'foreign', 'no es de este servidor');

        for (let index = 0; index < 10; index++) await createInvite(event, '501', {}, undefined, '11');
        await this.refused(() => createInvite(event, '501', {}, undefined, '11'), writes, 'eleventh creation', 'límite de seguridad de 10');

        for (let index = 0; index < 5; index++) await deleteInvite(event, 'own', '11', 'x');
        await this.refused(() => deleteInvite(event, 'own', '11', 'x'), writes, 'sixth deletion', 'límite de seguridad de 5');
    }
}
