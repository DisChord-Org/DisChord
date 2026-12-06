import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Test } from "../../../Test";
import { fieldKeys } from "../../../../src/chord/BDOSchema";
import { FileCompiler } from "../../../../src/cli/commands/FileCompiler";
import { FileSystem } from "../../../../src/utils/FileSystem";
import { File } from "../../../../src/utils/File";
import { ErrorMessage } from "../../../../src/errors/ErrorMessage";
import { ActionFamily, ActionFamilySpec, ActionNode, ActionResult, ActionSpec, DiscordAction, DisChordTokenType } from "../../../../src/dischord/types";
import { DiscordActions } from "../../../../src/dischord/tables/actions";
import { EventSelfTriggers } from "../../../../src/dischord/tables/mappings";
import { KickMemberSchema } from "../../../../src/dischord/tables/schemas";
import { RequiresActionHelpersRule } from "../../../../src/dischord/Analyzer/rules/RequiresActionHelpersRule";
import { channelExtensionsModule } from "../../../../src/dischord/corelib";

/**
 * @class ActionTableTest
 * @description Walks the table of actions (`DiscordActions`): every family has a runtime module that
 * embeds the policy its rows declare; every row has a schema named like it, a helper its family's
 * module exports, a phrase, a quota if it changes the server (and the barrier against loops), a
 * permission if its family names none, a verb no other action of its family has and a `result` that
 * decides the extensions the file imports. Then adds a row for an action that does not exist, with its
 * policy inside, and checks that the policy, the parser, the rules and the generator handle it with
 * nothing else written.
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

    /** The action the test adds: a row like `expulsar miembro`, under a name nothing else knows. */
    private static readonly Added = 'silenciar miembro';

    private static readonly LoopError = 'no puede usarse dentro de un bucle';

    private static readonly CommandFile = 'src/comandos/accion.chord';

    /** The file the generated code imports when it can hold a channel. */
    private static readonly ChannelExtensions = path.basename(channelExtensionsModule.path);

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

            (Object.keys(DiscordActions.families) as ActionFamily[]).forEach(family => this.checkFamily(family));
            this.checkUniqueVerbs(rows);

            const compiled = rows.map(([action, spec]) => this.checkRow(project, action, spec));

            // the check of `result` has to have seen both an action that gives back channels and one that does not
            [ true, false ].forEach(yields => {
                if (!compiled.some(([action, ok]) => ok && DiscordActions.yieldsChannels(ActionTableTest.node(action)) === yields)) {
                    throw new Error(`No row ${yields ? 'that gives back channels' : 'that gives back nothing'} compiled, so its 'result' was not checked`);
                }
            });

            this.checkSelfTriggers(project);
            this.checkAddedRow(project);
        } finally {
            fs.rmSync(project, { recursive: true, force: true });
        }
    }

    /** A family has a runtime module, and the module embeds the policy its rows and its spec declare. */
    private checkFamily (family: ActionFamily): void {
        const module = RequiresActionHelpersRule.modules[family];
        const spec: ActionFamilySpec = DiscordActions.families[family];

        if (!module) throw new Error(`The family '${family}' has no runtime module in 'RequiresActionHelpersRule.modules'`);

        const embedded = [
            `const WINDOW_MS = ${spec.quotaWindowMinutes} * 60 * 1000;`,
            `const BASE_QUOTA = ${JSON.stringify(DiscordActions.quotaOf(family))};`,
            `const MAX_TIER = ${spec.quotaMaxTier};`,
            `const WHAT = ${JSON.stringify(DiscordActions.phrasesOf(family))};`,
            ...(spec.permission ? [ `permissions.has(['${spec.permission.flag}'])`, `'${spec.permission.name}'` ] : [ `const PERMISSION = ${JSON.stringify(DiscordActions.permissionsOf(family))};` ])
        ];

        embedded.forEach(text => {
            if (!module.content.includes(text)) throw new Error(`The runtime module of '${family}' does not embed its policy: no '${text}'`);
        });
    }

    /** The runtime modules key their policy by verb: two actions of a family with the same verb would share it. */
    private checkUniqueVerbs (rows: [string, ActionSpec][]): void {
        const seen = new Map<string, string>();

        rows.forEach(([action, spec]) => {
            const key = `${spec.family} ${DiscordActions.verbOf(action as DiscordAction)}`;
            const other = seen.get(key);

            if (other !== undefined) {
                throw new Error(`'${action}' and '${other}' share the verb in the family '${spec.family}': the runtime keys its phrase and its quota by verb, so they would share them`);
            }

            seen.set(key, action);
        });
    }

    /**
     * @returns The action, and whether its block compiled (so that its `result` was checked).
     */
    private checkRow (project: string, action: DiscordAction, spec: ActionSpec): [DiscordAction, boolean] {
        const verb = DiscordActions.verbOf(action);
        const modules = RequiresActionHelpersRule.modules;

        if (spec.schema.name !== action) throw new Error(`'${action}': its schema is named '${spec.schema.name}'`);
        if (DiscordActions.find(verb, DiscordActions.objectOf(action)) !== action) throw new Error(`'${action}' is not found by its verb and object`);
        if (!modules[spec.family]?.content.includes(`export const ${spec.helper} =`)) throw new Error(`'${action}': the module of '${spec.family}' does not export '${spec.helper}'`);

        this.checkPolicy(action, spec);

        const outside = this.compileSource(project, `${ActionTableTest.block(action, spec)}\n`, 'suelto.chord');

        if (!outside?.includes(`'${action}' solo puede usarse dentro de un comando o un evento`)) throw new Error(`'${action}' outside a command or an event should be rejected, got: ${outside}`);

        const error = this.compileSource(project, ActionTableTest.inLoop(action, spec));

        if (spec.writes) {
            if (!error?.includes(`'${action}' ${ActionTableTest.LoopError}`)) throw new Error(`'${action}' in a loop should be rejected by the barrier, got: ${error}`);
        } else if (error?.includes(ActionTableTest.LoopError)) {
            throw new Error(`'${action}' only reads and was rejected in a loop`);
        }

        // a block that needs more than its required properties (`editar canal`, `obtener canal`) does not compile alone
        if (this.compileSource(project, ActionTableTest.command(ActionTableTest.block(action, spec))) !== undefined) return [ action, false ];

        this.checkResult(project, action, spec);

        return [ action, true ];
    }

    /**
     * What the runtime needs from a row, and that the policy of its family, as derived from the
     * table, holds it: its phrase, its quota if it changes the server, and a permission for it.
     */
    private checkPolicy (action: string, spec: ActionSpec): void {
        const verb = DiscordActions.verbOf(action as DiscordAction) as string;
        const family: ActionFamilySpec = DiscordActions.families[spec.family];
        const phrases: Record<string, string> = DiscordActions.phrasesOf(spec.family);
        const quota: Record<string, number> = DiscordActions.quotaOf(spec.family);
        const permissions: Record<string, unknown> = DiscordActions.permissionsOf(spec.family);

        if (typeof spec.phrase !== 'string' || spec.phrase.trim() === '') throw new Error(`'${action}' has no phrase for its runtime errors`);
        if (phrases[verb] !== spec.phrase) throw new Error(`The policy of '${spec.family}' does not carry the phrase of '${action}'`);

        if (spec.writes) {
            if (!Number.isInteger(spec.quota) || spec.quota <= 0) throw new Error(`'${action}' changes the server and has no quota`);
            if (quota[verb] !== spec.quota) throw new Error(`The policy of '${spec.family}' does not carry the quota of '${action}'`);
        } else if (spec.quota !== undefined || quota[verb] !== undefined) {
            throw new Error(`'${action}' only reads and has a quota`);
        }

        // a family names the permission of all its writes, or each of them names its own, never both
        if (family.permission && spec.permission) throw new Error(`'${action}' names a permission its family '${spec.family}' already names; the module would ignore it`);

        if (spec.writes && !family.permission) {
            if (!spec.permission?.flag || !spec.permission.name) throw new Error(`'${action}' changes the server and has no permission, nor does its family '${spec.family}'`);
            if (permissions[verb] !== spec.permission) throw new Error(`The policy of '${spec.family}' does not carry the permission of '${action}'`);
        }

        if (spec.result !== undefined && !Object.values(ActionResult).includes(spec.result)) throw new Error(`'${action}' gives back '${spec.result}', which is not an 'ActionResult'`);
    }

    /** What an action gives back decides whether the file imports the extensions of a channel. */
    private checkResult (project: string, action: string, spec: ActionSpec): void {
        const output = this.compileSource(project, ActionTableTest.command(ActionTableTest.block(action, spec)), ActionTableTest.CommandFile, true);
        const yields = spec.result === ActionResult.Canal || spec.result === ActionResult.Canales;

        if (output.includes(ActionTableTest.ChannelExtensions) !== yields) {
            throw new Error(`'${action}' ${yields ? 'gives back channels and the file does not' : 'gives back no channel and the file'} import${yields ? '' : 's'} '${ActionTableTest.ChannelExtensions}'`);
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

    /**
     * A row is all it takes: its policy reaches its family's, and the block parses, is validated with
     * its barriers and calls its helper, imported from its family's module.
     */
    private checkAddedRow (project: string): void {
        const rows = DiscordActions.rows as unknown as Record<string, ActionSpec>;
        const added = ActionTableTest.Added;
        const before = JSON.stringify(DiscordActions.phrasesOf(ActionFamily.Moderacion));
        const spec: ActionSpec = {
            family: ActionFamily.Moderacion,
            schema: { ...KickMemberSchema, name: added },
            helper: 'muteMember',
            args: DiscordActions.rows[DiscordAction.ExpulsarMiembro].args,
            writes: true,
            quota: 4,
            requiresServer: true,
            phrase: 'silenciar al miembro',
            permission: { flag: 'ModerateMembers', name: 'Aislar miembros temporalmente' }
        };

        rows[added] = spec;

        try {
            this.checkPolicy(added, spec);
            this.checkUniqueVerbs(Object.entries(rows));

            const after = JSON.stringify(DiscordActions.phrasesOf(ActionFamily.Moderacion));

            // the rows that were there keep their order, and the new one goes last
            if (after !== `${before.slice(0, -1)},"silenciar":"${spec.phrase}"}`) throw new Error(`The phrases of the family changed order with the added row: ${after}`);

            const output = this.compileSource(project, ActionTableTest.command(ActionTableTest.block(added, spec)), ActionTableTest.CommandFile, true);

            if (!output.includes(`await muteMember(ctx, "x", contexto.guildId, "x")`)) throw new Error(`The added action was not generated as a call of its helper:\n${output}`);
            if (!/import \{ muteMember \} from ["'].*moderation\.js["']/.test(output)) throw new Error(`The helper of the added action was not imported from its module:\n${output}`);

            this.checkResult(project, added, spec);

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

    /** A bare node of an action, as the parser builds it. */
    private static node (action: DiscordAction): ActionNode {
        return { type: DisChordTokenType.ACCION, action } as ActionNode;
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
