import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Test } from "../../../Test";
import { moderationModule } from "../../../../src/dischord/corelib";
import { memberOf } from "../RuntimeFakes";

/**
 * @class RolesRuntimeTest
 * @description Runs `dar rol`, `quitar rol` and `borrar rol` of the shared moderation module against a fake client:
 * the barrier on the role, the reason that reaches the audit log and the quota. No refused case may
 * reach the client.
 */
export class RolesRuntimeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Roles Runtime - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to refuse every role change that skips a barrier before calling the client';

    private file = '';
    private loads = 0;

    /**
     * Not a comparison with a snapshot: it executes the module.
     * @override
     */
    protected override async run (): Promise<void> {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-roles-'));

        try {
            this.file = path.join(directory, 'moderation.mjs');
            fs.writeFileSync(this.file, moderationModule.content);

            await this.calls();
            await this.roleBarrier();
            await this.quota();
            await this.deletion();
            await this.refusals();
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    }

    /** A fresh copy of the module, so the quota of one case does not count in another. */
    private async load (): Promise<any> {
        return await import(`${pathToFileURL(this.file).href}?v=${this.loads++}`);
    }

    // the server '11', owned by '100', with a role at each position from 1 to 6
    private world (error?: any): any {
        const calls: any[] = [];
        const route = (guildId: string) => ({
            members: (memberId: string) => ({
                roles: (roleId: string) => {
                    const call = (method: string) => async (args: any) => {
                        if (error) throw error;
                        calls.push([ method, guildId, memberId, roleId, args.reason ]);
                    };

                    return { put: call('put'), delete: call('delete') };
                }
            })
        });

        const client: any = {
            botId: '900',
            cache: { guilds: { count: async () => 1 } },
            guilds: { fetch: async () => ({ ownerId: '100' }) },
            roles: {
                list: async () => [ 1, 2, 3, 4, 5, 6 ].map(position => ({ id: `50${position}`, position, managed: position === 2 })),
                delete: async (guildId: string, roleId: string, reason: string) => {
                    if (error) throw error;
                    calls.push([ 'destroy', guildId, roleId, reason ]);
                }
            },
            proxy: { guilds: route }
        };

        return { client, calls };
    }

    private command (client: any, id: string, position: number, flags: string[] = [ 'ManageRoles' ]): any {
        const member = memberOf(id, '11', flags);
        member.roles.highest = async () => ({ position });

        return { cliente: client, contexto: { member, author: { id }, guildId: '11', command: { name: 'rango' } } };
    }

    private async refused (action: () => Promise<unknown>, calls: any[], label: string, expected: string): Promise<void> {
        let message = '';
        const before = calls.length;

        try {
            await action();
        } catch (error) {
            message = error instanceof Error ? error.message : String(error);
        }

        if (!message.includes(expected)) throw new Error(`${label}: expected '${expected}', got '${message}'`);
        if (calls.length !== before) throw new Error(`${label}: the client was called after refusing it`);
    }

    private expect (actual: unknown, expected: unknown, label: string): void {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }

    private async calls (): Promise<void> {
        const { giveRole, removeRole } = await this.load();
        const { client, calls } = this.world();

        await giveRole({ cliente: client }, '300', '501', '11', 'bienvenida');
        await removeRole({ cliente: client }, Promise.resolve({ id: '300' }), { id: '0502' }, '11', 'adiós');

        this.expect(calls, [
            [ 'put', '11', '300', '501', '[DisChord] evento: bienvenida' ],
            [ 'delete', '11', '300', '502', '[DisChord] evento: adiós' ]
        ], 'the routes and the reason of the audit log');
    }

    private async roleBarrier (): Promise<void> {
        const module = await this.load();
        const { client, calls } = this.world();
        const moderator = this.command(client, '200', 4);

        for (const action of [ 'giveRole', 'removeRole' ]) {
            for (const high of [ '504', '505', '0506' ]) {
                await this.refused(() => module[action](moderator, '300', high, '11', 'x'), calls, `${action} ${high}`, 'no está por debajo');
            }
        }

        await this.refused(() => module.giveRole(moderator, '300', '599', '11', 'x'), calls, 'unknown role', 'no existe en este servidor');
        await this.refused(() => module.giveRole(moderator, '300', '11', '11', 'x'), calls, '@everyone', '@everyone');
        await this.refused(() => module.giveRole(moderator, '300', 'admin', '11', 'x'), calls, 'role by name', "'rol' no es un identificador");
        await this.refused(() => module.giveRole(this.command(client, '200', 4, []), '300', '501', '11', 'x'), calls, 'no permission', "'Gestionar roles'");

        // the barrier is on the role: the owner, the invoker and a superior may get a lower one
        for (const target of [ '100', '200', '300' ]) await module.giveRole(moderator, target, '503', '11', 'x');
        await module.giveRole(this.command(client, '100', 0), '300', '506', '11', 'x');

        this.expect(calls.length, 4, 'lower roles, and any role for the owner');
    }

    private async quota (): Promise<void> {
        const module = await this.load();
        const { client, calls } = this.world();
        const ctx = { cliente: client };

        // a refused role does not use the quota
        await this.refused(() => module.removeRole(ctx, '300', '599', '11', 'x'), calls, 'unknown role', 'no existe');

        for (let index = 0; index < 10; index++) await module.removeRole(ctx, `3${index}0`, '501', '11', 'x');
        await this.refused(() => module.removeRole(ctx, '400', '501', '11', 'x'), calls, 'eleventh removal', 'límite de seguridad de 10');

        for (let index = 0; index < 30; index++) await module.giveRole(ctx, `6${index}0`, '501', '11', 'x');
        await this.refused(() => module.giveRole(ctx, '999', '501', '11', 'x'), calls, 'thirty-first role', 'límite de seguridad de 30');
    }

    private async deletion (): Promise<void> {
        const module = await this.load();
        const { client, calls } = this.world();
        const moderator = this.command(client, '200', 4);
        const event = { cliente: client };

        await this.refused(() => module.deleteRole(moderator, '504', '11', 'x'), calls, 'delete own height', 'no está por debajo');
        await this.refused(() => module.deleteRole(moderator, '502', '11', 'x'), calls, 'managed role', 'lo gestiona una integración');
        await this.refused(() => module.deleteRole(moderator, '11', '11', 'x'), calls, 'delete @everyone', 'no se puede borrar');
        await this.refused(() => module.deleteRole(moderator, '599', '11', 'x'), calls, 'delete unknown', 'no existe en este servidor');
        await this.refused(() => module.deleteRole(this.command(client, '200', 4, []), '501', '11', 'x'), calls, 'delete without permission', "'Gestionar roles'");
        await this.refused(() => module.deleteRole(event, '501', '11', ' '), calls, 'delete without reason', 'Falta la razón');
        await this.refused(() => module.deleteRole(moderator, '501', '12', 'x'), calls, 'delete in another server', 'borrar el rol');

        for (let index = 0; index < 5; index++) await module.deleteRole(event, { id: '0501' }, '11', 'limpieza');
        this.expect(calls[0], [ 'destroy', '11', '501', '[DisChord] evento: limpieza' ], 'the deletion and its reason');
        await this.refused(() => module.deleteRole(event, '501', '11', 'x'), calls, 'sixth deletion', 'límite de seguridad de 5');

        const refusing = this.world({ metadata: { status: 403 } });
        await this.refused(() => module.deleteRole({ cliente: refusing.client }, '501', '13', 'x'), refusing.calls, 'delete 403', 'quiere borrar');
    }

    private async refusals (): Promise<void> {
        const module = await this.load();
        const { client, calls } = this.world({ metadata: { status: 403 } });

        await this.refused(() => module.giveRole({ cliente: client }, '300', '501', '11', 'x'), calls, '403', 'El rol del bot');
    }
}
