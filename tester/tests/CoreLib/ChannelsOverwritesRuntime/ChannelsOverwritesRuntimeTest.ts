import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Test } from "../../../Test";
import { channelsModule } from "../../../../src/dischord/corelib";
import { memberOf, OWNER_ID } from "../RuntimeFakes";

/**
 * @class ChannelsOverwritesRuntimeTest
 * @description Runs the shared `channels` module against a fake client for `permisos`: it only adds,
 * permission by permission, a channel created in a category starts from those of the category, and
 * inside a command whoever ran it needs 'Gestionar roles' and every permission they give or take away.
 */
export class ChannelsOverwritesRuntimeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Channels Overwrites Runtime - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to add the permissions of a channel, only the ones its invoker could give';

    private helpers: any;
    private calls: unknown[] = [];

    /** What the channel `21` and the category `30` of the server `11` have: view (1024) and send (2048). */
    private readonly existing = [ { id: '50', type: 0, allow: '3072', deny: '0' }, { id: '11', type: 0, allow: '0', deny: '1024' } ];

    /**
     * Not a comparison with a snapshot: it executes the module.
     * @override
     */
    protected override async run (): Promise<void> {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-channels-overwrites-'));

        try {
            const file = path.join(directory, 'channels.mjs');
            fs.writeFileSync(file, channelsModule.content);
            this.helpers = await import(pathToFileURL(file).href);

            await this.assertOnlyAdds();
            await this.assertCategoryIsKept();
            await this.assertInvoker();
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    }

    private categoryGuild = '11';

    private context (...flags: string[]): any {
        const cliente = {
            cache: { guilds: { count: async () => 1 }, overwrites: { raw: async () => [] } },
            guilds: {
                fetch: async () => ({ ownerId: OWNER_ID }),
                channels: { create: async (_guild: string, body: any) => { this.calls.push([ 'create', body.permission_overwrites ]); return { id: 'new' }; } }
            },
            channels: {
                fetch: async (id: string) => ({ id, guildId: '11' }),
                edit: async (id: string) => { this.calls.push([ 'edit', id ]); return { id }; }
            },
            proxy: {
                channels: (id: string) => ({
                    get: async () => ({ id, guild_id: id === '30' ? this.categoryGuild : '11', permission_overwrites: this.existing }),
                    permissions: (target: string) => ({ put: async ({ body }: any) => { this.calls.push([ 'put', id, target, body.type, body.allow, body.deny ]); } })
                })
            }
        };

        return { cliente, contexto: { member: memberOf('200', '11', flags), author: { id: '200' }, guildId: '11' } };
    }

    private expect (expected: unknown[], label: string): void {
        if (JSON.stringify(this.calls) !== JSON.stringify(expected)) throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(this.calls)}`);
        this.calls = [];
    }

    private readonly manager = [ 'ManageChannels', 'ManageRoles', 'ViewChannel', 'SendMessages' ];

    private edit (ctx: any, permisos: unknown[]): Promise<unknown> {
        return this.helpers.editChannel(ctx, '21', {}, undefined, '11', permisos);
    }

    private async assertOnlyAdds (): Promise<void> {
        // the role keeps sending, loses nothing it was not told to, and `@everyone` is not touched
        await this.edit(this.context(...this.manager), [ { type: 0, id: '50', allow: '0', deny: '1024' }, { type: 1, id: { id: '60' }, allow: '1024', deny: '0' } ]);
        this.expect([ [ 'put', '21', '50', 0, '2048', '1024' ], [ 'put', '21', '60', 1, '1024', '0' ] ], 'editar adds');

        // with something else to change, the channel is edited first
        await this.helpers.editChannel(this.context(...this.manager), '21', { name: 'y' }, undefined, '11', [ { type: 1, id: '60', allow: '1024', deny: '0' } ]);
        this.expect([ [ 'edit', '21' ], [ 'put', '21', '60', 1, '1024', '0' ] ], 'editar changes and adds');
    }

    private async assertCategoryIsKept (): Promise<void> {
        await this.helpers.createChannel(this.context(...this.manager), '11', { name: 'x', parent_id: '30' }, [ { type: 1, id: '60', allow: '1024', deny: '0' } ]);
        this.expect([ [ 'create', [ ...this.existing, { id: '60', type: 1, allow: '1024', deny: '0' } ] ] ], 'crear in a category');

        // the permissions of a category of another server are not copied
        this.categoryGuild = '12';
        await this.assertThrowsWith(() => this.helpers.createChannel(this.context(...this.manager), '11', { name: 'x', parent_id: '30' }, [ { type: 1, id: '60', allow: '1024', deny: '0' } ]), 'La categoría no pertenece al servidor');
        this.expect([], 'nothing is created after a refusal');
    }

    private async assertInvoker (): Promise<void> {
        const view = [ { type: 1, id: '60', allow: '1024', deny: '0' } ];

        await this.assertThrowsWith(() => this.edit(this.context('ManageChannels', 'ViewChannel'), view), 'Gestionar roles');
        await this.assertThrowsWith(() => this.edit(this.context('ManageChannels', 'ManageRoles', 'ViewChannel'), [ { type: 1, id: '60', allow: '0', deny: '2048' } ]), 'que no tiene');
        await this.assertThrowsWith(() => this.helpers.createChannel(this.context('ManageChannels'), '11', { name: 'x' }, view), 'Gestionar roles');
        this.expect([], 'nothing is written after a refusal');

        await this.edit(this.context('Administrator'), view);
        this.expect([ [ 'put', '21', '60', 1, '1024', '0' ] ], 'an administrator gives any');
    }

    private async assertThrowsWith (action: () => Promise<unknown>, fragment: string): Promise<void> {
        const message = await action().then(() => 'it went through', error => String((error as Error).message));
        if (!message.includes(fragment)) throw new Error(`expected '${fragment}', got '${message}'`);
    }
}
