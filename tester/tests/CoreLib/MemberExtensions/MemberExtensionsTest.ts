import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Test } from "../../../Test";
import { corelib as chordCorelib } from "../../../../src/chord/corelib/corelib.data";
import { memberExtensionsModule, memberPropertyNames } from "../../../../src/dischord/corelib";

/**
 * @class MemberExtensionsTest
 * @description Runs the shared module that gives server members their own Spanish properties (`premiumDesde`,
 * `esImpulsor`) and method (`tieneRol`) against a stand-in for Seyfert's `GuildMember`, since `seyfert` is not
 * installed in this repository, and checks that it does not hide Seyfert's own `roles` getter.
 */
export class MemberExtensionsTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Member Extensions - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to define the Spanish boost data and role check over a member without hiding its role manager';

    /**
     * Not a comparison with a snapshot: it executes the module.
     * @override
     */
    protected override async run (): Promise<void> {
        const chordMembers = new Set(Object.values<{ methods: object; properties?: object }>(chordCorelib.classes).flatMap(entry => [ ...Object.keys(entry.methods), ...Object.keys(entry.properties ?? {}) ]));
        const clashing = Object.keys(memberPropertyNames).filter(name => chordMembers.has(name));

        if (clashing.length > 0) throw new Error(`Member properties named like a core library member: ${clashing.join(', ')}`);
        if ('roles' in memberPropertyNames) throw new Error("'roles' is translated to '_roles' and must have no runtime getter");

        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-member-extensions-'));

        try {
            const stub = path.join(directory, 'node_modules', 'seyfert');
            fs.mkdirSync(stub, { recursive: true });
            fs.writeFileSync(path.join(stub, 'package.json'), JSON.stringify({ name: 'seyfert', type: 'module', main: 'index.js' }));
            fs.writeFileSync(path.join(stub, 'index.js'), `
                export class GuildMember {
                    constructor (fields) { Object.assign(this, fields); }
                    get roles () {
                        return { keys: Object.freeze([ ...this._roles, this.guildId ]) };
                    }
                }
            `);

            const file = path.join(directory, 'memberExtensions.mjs');
            fs.writeFileSync(file, memberExtensionsModule.content);
            await import(pathToFileURL(file).href);

            const { GuildMember } = await import(pathToFileURL(path.join(stub, 'index.js')).href);
            const make = (fields: any) => new GuildMember(fields) as any;

            const boostDate = '2020-01-02T03:04:05.000Z';
            const member = make({ id: '1', guildId: 'guild', _roles: [ 'r1', 'r2' ], premiumSince: boostDate });

            this.expectEqual(member.roles.keys.join(','), 'r1,r2,guild', 'Seyfert role manager remains');
            this.expectEqual(member.tieneRol('r1'), true, 'tieneRol assigned role');
            this.expectEqual(member.tieneRol('r3'), false, 'tieneRol missing role');
            this.expectEqual(member.tieneRol('guild'), false, 'tieneRol ignores @everyone');
            this.expectEqual(member.esImpulsor, true, 'esImpulsor true');
            this.expectEqual(member.premiumDesde instanceof Date, true, 'premiumDesde is a date');
            this.expectEqual(member.premiumDesde.getTime(), Date.parse(boostDate), 'premiumDesde timestamp');

            const plain = make({ id: '2', guildId: 'guild', _roles: [], premiumSince: null });
            this.expectEqual(plain.tieneRol('guild'), false, 'tieneRol without roles ignores @everyone');
            this.expectEqual(plain.esImpulsor, false, 'esImpulsor false');
            this.expectEqual(plain.premiumDesde, undefined, 'premiumDesde without boost');

            const invalid = make({ id: '3', guildId: 'guild', _roles: [], premiumSince: 'not a date' });
            this.expectEqual(invalid.premiumDesde, undefined, 'premiumDesde invalid date');
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    }

    private expectEqual (actual: unknown, expected: unknown, label: string): void {
        if (actual !== expected) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`);
    }
}
