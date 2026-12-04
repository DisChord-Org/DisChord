import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { Test } from "../../../Test";

/**
 * @class SnapshotSyntaxTest
 * @description A snapshot test only says that the generated code did not change, not that it runs: this checks that every
 * `expected.js` is valid JavaScript (`node --check`, which parses the file as an ES module without running it).
 */
export class SnapshotSyntaxTest extends Test {
    /** How many files are parsed at the same time, each in a process of its own. */
    private static readonly BATCH_SIZE = 16;

    /**
     * @type {string}
     */
    public readonly name: string = 'Snapshot Syntax - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "It has to keep the generated code of every snapshot valid JavaScript";

    /**
     * @override
     */
    protected override async run (): Promise<void> {
        const root = path.join(process.cwd(), 'tester', 'tests');
        const snapshots = fs.readdirSync(root, { recursive: true, encoding: 'utf-8' }).filter(file => path.basename(file) === 'expected.js');
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-snapshots-'));
        const problems: string[] = [];

        try {
            for (let start = 0; start < snapshots.length; start += SnapshotSyntaxTest.BATCH_SIZE) {
                const batch = snapshots.slice(start, start + SnapshotSyntaxTest.BATCH_SIZE);

                await Promise.all(batch.map(async (snapshot, index) => {
                    const file = path.join(directory, `${start + index}.mjs`);
                    fs.copyFileSync(path.join(root, snapshot), file);

                    try {
                        await promisify(execFile)(process.execPath, ['--check', file]);
                    } catch (error) {
                        const detail = String((error as { stderr?: string }).stderr ?? error).split('\n').slice(0, 6).join('\n');
                        problems.push(`${snapshot} is not valid JavaScript:\n${detail}`);
                    }
                }));
            }
        } finally {
            fs.rmSync(directory, { recursive: true, force: true });
        }

        if (snapshots.length === 0) throw new Error(`No snapshot found under ${root}`);
        if (problems.length > 0) throw new Error(problems.join('\n'));
    }
}
