import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Test } from "../../../Test";
import { runtimeHelpersModule } from "../../../../src/chord/corelib";

type RolesHelper = {
    chordRoles: (receiver: any) => unknown;
};

/**
 * @class MemberRolesRuntimeTest
 * @description Runs `chordRoles`: it returns a member's own role ids without `@everyone`, and keeps the `roles` field of a plain object.
 */
export class MemberRolesRuntimeTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Member Roles Runtime - Test';

    /**
     * @type {string}
     */
    public readonly description: string = 'It has to read a member role ids at run time and keep a plain object field';

    /**
     * Not a comparison with a snapshot: it executes the runtime helper.
     * @override
     */
    protected override async run (): Promise<void> {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-member-roles-'));

        try {
            const file = path.join(directory, 'runtimeHelpers.mjs');
            fs.writeFileSync(file, runtimeHelpersModule.content);
            const { chordRoles } = await import(pathToFileURL(file).href) as RolesHelper;

            const ids = [ 'r1', 'r2' ];
            const member = { _roles: ids, roles: { keys: [ ...ids, 'guild' ] } };
            const read = chordRoles(member);

            if (read !== ids) throw new Error(`chordRoles(member) gave ${JSON.stringify(read)}, expected ${JSON.stringify(ids)}`);

            const plain = { roles: [ 'r1' ] };
            if (chordRoles(plain) !== plain.roles) throw new Error('chordRoles(plain) did not keep the object own roles field');

            const emptyMember = { _roles: [], roles: { keys: [ 'guild' ] } };
            if ((chordRoles(emptyMember) as unknown[]).length !== 0) throw new Error('chordRoles(empty member) did not return an empty list');
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }
    }
}
