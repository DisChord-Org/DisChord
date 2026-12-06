import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Test } from "../../../Test";
import { fieldKeys } from "../../../../src/chord/BDOSchema";
import { FileCompiler } from "../../../../src/cli/commands/FileCompiler";
import { FileSystem } from "../../../../src/utils/FileSystem";
import { File } from "../../../../src/utils/File";
import { ErrorMessage } from "../../../../src/errors/ErrorMessage";
import { ActionFamily, DiscordAction } from "../../../../src/dischord/types";
import { ActionSpec, DiscordActions } from "../../../../src/dischord/tables/actions";
import { EventSelfTriggers } from "../../../../src/dischord/tables/mappings";
import { KickMemberSchema } from "../../../../src/dischord/tables/schemas";
import { RequiresActionHelpersRule } from "../../../../src/dischord/Analyzer/rules/RequiresActionHelpersRule";
import { channelActionPhrases, channelQuota, moderationActionPhrases, moderationQuota } from "../../../../src/dischord/corelib";

/**
 * @class ActionTableTest
 * @description Walks the table of actions (`DiscordActions`): every row has a schema named like it, a
 * helper its family's runtime module exports and, if it changes the server, a quota, a phrase and the
 * barrier against loops. Then adds a row for an action that does not exist and checks that the parser,
 * the rules and the generator handle it with nothing else written.
 */
export class ActionTableTest extends Test {
    /**
     * @type {string}
     */
    public readonly name: string = 'Action Table - Test';

    /**
     * @type {string}
     */
    public readonly description: string = "Every row of the table of actions has to be complete, and a new row has to be enough to add an action";

    /** The runtime policy of each family, keyed by verb: what a write action needs at run time. */
    private static readonly policies: Readonly<Record<ActionFamily, { quota: Record<string, number>; phrases: Record<string, string> }>> = {
        [ActionFamily.Canal]: { quota: channelQuota, phrases: channelActionPhrases },
        [ActionFamily.Moderacion]: { quota: moderationQuota, phrases: moderationActionPhrases }
    };

    /** The action the test adds: a row like `expulsar miembro`, under a name nothing else knows. */
    private static readonly Added = 'silenciar miembro';

    private static readonly LoopError = 'no puede usarse dentro de un bucle';

    private static readonly CommandFile = 'src/comandos/accion.chord';

    /**
     * Not a comparison with a snapshot: it reads the table and compiles a block of each row.
     * @override
     */
    protected override async run (): Promise<void> {
        const project = fs.mkdtempSync(path.join(os.tmpdir(), 'dischord-actions-'));

        fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({ name: 'actions', type: 'module' }));
        [ 'src/comandos', 'src/eventos' ].forEach(folder => fs.mkdirSync(path.join(project, folder), { recursive: true }));

        try {
            const rows = Object.entries(DiscordActions.rows) as [DiscordAction, ActionSpec][];

            if (rows.length === 0) throw new Error('The table of actions is empty; the check would pass on nothing');

            rows.forEach(([action, spec]) => this.checkRow(project, action, spec));
            this.checkSelfTriggers(project);
            this.checkAddedRow(project);
        } finally {
            fs.rmSync(project, { recursive: true, force: true });
        }
    }

    private checkRow (project: string, action: DiscordAction, spec: ActionSpec): void {
        const verb = DiscordActions.verbOf(action);
        const modules = RequiresActionHelpersRule.modules;
        const policy = ActionTableTest.policies[spec.family];

        if (spec.schema.name !== action) throw new Error(`'${action}': its schema is named '${spec.schema.name}'`);
        if (DiscordActions.find(verb, DiscordActions.objectOf(action)) !== action) throw new Error(`'${action}' is not found by its verb and object`);
        if (!modules[spec.family]?.content.includes(`export const ${spec.helper} =`)) throw new Error(`'${action}': the module of '${spec.family}' does not export '${spec.helper}'`);
        if (policy?.phrases[verb] === undefined) throw new Error(`'${action}' has no phrase in the runtime policy of '${spec.family}'`);

        const outside = this.compileSource(project, `${ActionTableTest.block(action, spec)}\n`, 'suelto.chord');

        if (!outside?.includes(`'${action}' solo puede usarse dentro de un comando o un evento`)) throw new Error(`'${action}' outside a command or an event should be rejected, got: ${outside}`);

        const error = this.compileSource(project, ActionTableTest.inLoop(action, spec));

        if (spec.writes) {
            if (policy.quota[verb] === undefined) throw new Error(`'${action}' changes the server and has no quota`);
            if (!error?.includes(`'${action}' ${ActionTableTest.LoopError}`)) throw new Error(`'${action}' in a loop should be rejected by the barrier, got: ${error}`);
        } else if (error?.includes(ActionTableTest.LoopError)) {
            throw new Error(`'${action}' only reads and was rejected in a loop`);
        }
    }

    /**
     * Every action an event rejects is a row that changes the server, the only ones with the barrier,
     * and the barrier does reject it in that event.
     */
    private checkSelfTriggers (project: string): void {
        Object.entries(EventSelfTriggers).forEach(([event, actions]) => actions.forEach(action => {
            const spec = DiscordActions.rows[action];

            if (!spec?.writes) throw new Error(`'${event}' rejects '${action}', which is not an action that changes the server`);

            const error = this.compileSource(project, `nuevo evento ${event} {\n${ActionTableTest.block(action, spec)}\n}\n`, `src/eventos/${event}.chord`);

            if (!error?.includes(`'${action}' dentro del evento '${event}' lo dispararía`)) throw new Error(`'${action}' in '${event}' should be rejected, got: ${error}`);
        }));
    }

    /** A row is all it takes: the block parses, is validated with its barriers and calls its helper, imported from its family's module. */
    private checkAddedRow (project: string): void {
        const rows = DiscordActions.rows as Record<string, ActionSpec>;
        const added = ActionTableTest.Added as DiscordAction;
        const spec: ActionSpec = { ...rows[DiscordAction.ExpulsarMiembro], schema: { ...KickMemberSchema, name: added }, helper: 'muteMember' };

        rows[added] = spec;

        try {
            const output = this.compileSource(project, ActionTableTest.command(ActionTableTest.block(added, spec)), ActionTableTest.CommandFile, true);

            if (!output.includes(`await muteMember(ctx, "x", contexto.guildId, "x")`)) throw new Error(`The added action was not generated as a call of its helper:\n${output}`);
            if (!/import \{ muteMember \} from ["'].*moderation\.js["']/.test(output)) throw new Error(`The helper of the added action was not imported from its module:\n${output}`);

            const error = this.compileSource(project, ActionTableTest.inLoop(added, spec));

            if (!error?.includes(`'${added}' ${ActionTableTest.LoopError}`)) throw new Error(`The added action was not rejected in a loop, got: ${error}`);
        } finally {
            delete rows[added];
        }
    }

    /**
     * Compiles `source` as the file at `at` of the project (a command by default): its error, or with `output`, its generated code.
     */
    private compileSource (project: string, source: string, at?: string): string | undefined;
    private compileSource (project: string, source: string, at: string, output: true): string;
    private compileSource (project: string, source: string, at = ActionTableTest.CommandFile, output = false): string | undefined {
        const file = File.withContent(path.join(project, at), source);
        const config = FileSystem.layoutOf(file);

        try {
            const compiled = new FileCompiler({ run: false, depth: 1 }).compile(file, config, config.distDir);
            return output ? compiled.output : undefined;
        } catch (failure) {
            if (output) throw failure;
            return ErrorMessage.of(failure);
        }
    }

    /** The block of an action with only its required properties, each a text. */
    private static block (action: string, spec: ActionSpec): string {
        const required = spec.schema.fields.filter(field => field.required).map(field => `${fieldKeys(field.key)[0]} "x"`);

        return `${action} {\n${required.join('\n')}\n}`;
    }

    private static command (body: string): string {
        return `nuevo comando Accion {\n    descripcion "accion"\n\n${body}\n}\n`;
    }

    private static inLoop (action: string, spec: ActionSpec): string {
        return ActionTableTest.command(`para (i en rango(2)) {\n${ActionTableTest.block(action, spec)}\n}`);
    }
}
