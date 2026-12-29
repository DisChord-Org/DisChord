import { BDOSchema } from "../../chord/BDOSchema";
import {
    ActionArgument, ActionFamily, ActionFamilySpec, ActionNode, ActionPermission, ActionResult, ActionSpec, ActionVerb, ChannelProperty,
    DiscordAction, DisChordASTNode, DisChordNode, DisChordNodeType, DisChordTokenType, InvitationProperty, ModerationProperty
} from "../types";
import {
    BanMemberSchema, CreateChannelSchema, DeleteChannelSchema, EditChannelSchema, GetChannelSchema, GiveRoleSchema, KickMemberSchema, ListChannelsSchema,
    RemoveRoleSchema, UnbanUserSchema, ReadMessagesSchema, DeleteRoleSchema, CreateInviteSchema, ListInvitesSchema, DeleteInviteSchema
} from "./schemas";
import { ActionChecks } from "./actionChecks";

/**
 * The table of Discord actions: one row per `<verbo> <objeto>` block, the single source of truth
 * the parser (`DisChordParser.tryParseUnreservedAction`, `ActionParser`), the generator (`ActionVisitor`),
 * the rules (`ValidateActionsRule`, `RequiresActionHelpersRule`, and the extension rules through
 * `result`), the vocabulary and the runtime modules read. A row holds its runtime policy too (the
 * phrase of its errors, its quota, its permission), and each runtime module embeds the policy of its
 * family as `phrasesOf`, `quotaOf` and `permissionsOf` derive it from the rows.
 *
 * Adding an action to a family that exists (4 files):
 *  1. `types/actions.ts`: its key in `DiscordAction` (and, if a property is read by name outside its
 *     schema, in the `*Property` of its family).
 *  2. `tables/schema/<family>.ts`: its schema, named like the action (`tables/schemas.ts` re-exports it).
 *  3. Here: its row, with its `phrase`, its `quota` and `setsOff` if it `writes` (the events that report
 *     its effect, which it must not run in), its `permission` if the family does
 *     not name one, its `result` if it gives something back, and its `checks` (new ones go in
 *     `ActionChecks`, `tables/actionChecks.ts`).
 *  4. `corelib/<module of the family>.ts`: its helper, `export const ${row.helper}`, with the barriers
 *     of the family and `consumeQuota` if it writes (a read of the channels goes in `ChannelReadRuntime.ts`,
 *     which `channels.ts` embeds). Its phrase, quota and permission reach the module from the row.
 *
 * Adding a family (5 files and 2 new ones): its key in `ActionFamily` and its actions
 * (`types/actions.ts`); its entry in `families` and its rows (here); a new schema file and its line in
 * `tables/schemas.ts`; a new runtime module in `corelib/` that embeds `phrasesOf` and the quota
 * (`QuotaRuntime.renderConstants` and `render`, with `ContextRuntime`) and, if its actions name their own
 * permission, `permissionsOf`, or, if the family names one, `families[F].permission` written by hand
 * as `channels.ts` does, exported from `corelib/index.ts`; and that module in `RequiresActionHelpersRule.modules`, which
 * cannot live here because the modules read this table. A new kind of `result` (a role) is more: a
 * value of `ActionResult`, a method like `yieldsChannels`, the rule that imports its extensions and
 * `ActionTableTest.checkResult`, which only knows channels.
 *
 * `ActionTableTest` checks the rows, the policy each module embeds and the module of each family;
 * typecheck catches a missing phrase or quota and a module not exported; the snapshots catch a wrong `result`.
 *
 * Known limit: the runtime modules key their policy by VERB (`crear`), not by action (`crear canal`),
 * so two actions of one family cannot share a verb: they would share a phrase and a quota. Keying it
 * by action would change the emitted JavaScript; `ActionTableTest` fails if two actions of a family
 * share a verb.
 */
export class DiscordActions {
    /** What the actions of each family share. */
    public static readonly families = {
        [ActionFamily.Canal]: {
            loopPattern: 'crear, editar o borrar canales en serie es el patrón de un borrado o una creación masivos',
            quotaWindowMinutes: 10,
            quotaMaxTier: 3,
            permission: { flag: 'ManageChannels', name: 'Gestionar canales' },
            checks: []
        },
        [ActionFamily.Moderacion]: {
            loopPattern: 'moderar en serie es el patrón de un baneo, una expulsión o un cambio de roles masivos',
            quotaWindowMinutes: 10,
            quotaMaxTier: 3,
            checks: [ ActionChecks.namesAUser ]
        },
        [ActionFamily.Invitacion]: {
            loopPattern: 'crear o borrar invitaciones en serie es el patrón de un spam o de un borrado masivo',
            quotaWindowMinutes: 10,
            quotaMaxTier: 3,
            checks: []
        }
    } as const satisfies Record<ActionFamily, ActionFamilySpec>;

    /** Every action, in the order the vocabulary lists them and the runtime modules key their policy. */
    public static readonly rows = {
        [DiscordAction.CrearCanal]: {
            family: ActionFamily.Canal,
            schema: CreateChannelSchema,
            helper: 'createChannel',
            args: [ ActionArgument.Server, ActionArgument.Body, { whenGiven: ChannelProperty.Permisos, then: [ ActionArgument.Overwrites ] } ],
            writes: true,
            quota: 10,
            setsOff: [ 'canalCreado' ],
            requiresServer: true,
            result: ActionResult.Canal,
            phrase: 'crear el canal',
            checks: [ ActionChecks.validOverwrites ]
        },
        [DiscordAction.EditarCanal]: {
            family: ActionFamily.Canal,
            schema: EditChannelSchema,
            helper: 'editChannel',
            args: [
                { property: ChannelProperty.Canal }, ActionArgument.Body, { property: ChannelProperty.Razon }, ActionArgument.ContextServer,
                { whenGiven: ChannelProperty.Permisos, then: [ ActionArgument.Overwrites ] }
            ],
            writes: true,
            quota: 10,
            setsOff: [ 'canalEditado' ],
            requiresServer: false,
            result: ActionResult.Canal,
            phrase: 'editar el canal',
            checks: [ ActionChecks.changesSomething, ActionChecks.validOverwrites ]
        },
        [DiscordAction.BorrarCanal]: {
            family: ActionFamily.Canal,
            schema: DeleteChannelSchema,
            helper: 'deleteChannel',
            args: [ { property: ChannelProperty.Canal }, { property: ChannelProperty.Razon }, ActionArgument.ContextServer ],
            writes: true,
            quota: 5,
            setsOff: [ 'canalBorrado' ],
            requiresServer: false,
            result: ActionResult.Canal,
            phrase: 'borrar el canal'
        },
        [DiscordAction.ObtenerCanal]: {
            family: ActionFamily.Canal,
            schema: GetChannelSchema,
            helper: 'getChannel',
            // by name it also passes the name and the filters that narrow it; by id, nothing more
            args: [ { property: ChannelProperty.Id }, ActionArgument.Server, { whenGiven: ChannelProperty.Nombre, then: [ { property: ChannelProperty.Nombre }, ActionArgument.Body ] } ],
            writes: false,
            requiresServer: { whenGiven: ChannelProperty.Nombre },
            result: ActionResult.Canal,
            phrase: 'obtener el canal',
            checks: [ ActionChecks.namesOneChannel ]
        },
        [DiscordAction.ListarCanales]: {
            family: ActionFamily.Canal,
            schema: ListChannelsSchema,
            helper: 'listChannels',
            args: [ ActionArgument.Server, ActionArgument.Body ],
            writes: false,
            requiresServer: true,
            result: ActionResult.Canales,
            phrase: 'listar los canales'
        },
        [DiscordAction.LeerMensajes]: {
            family: ActionFamily.Canal,
            schema: ReadMessagesSchema,
            helper: 'readMessages',
            args: [ { property: ChannelProperty.Canal }, { property: ChannelProperty.Limite }, ActionArgument.ContextServer ],
            writes: false,
            requiresServer: false,
            phrase: 'leer los mensajes'
        },
        [DiscordAction.BanearMiembro]: {
            family: ActionFamily.Moderacion,
            schema: BanMemberSchema,
            helper: 'banMember',
            args: [ { property: ModerationProperty.Usuario }, ActionArgument.Server, { property: ModerationProperty.Razon }, { property: ModerationProperty.BorrarMensajes } ],
            writes: true,
            quota: 3,
            setsOff: [ 'usuarioDesbaneado' ],
            requiresServer: true,
            phrase: 'banear al usuario',
            permission: { flag: 'BanMembers', name: 'Banear miembros' },
            checks: [ ActionChecks.deleteSecondsInRange ]
        },
        [DiscordAction.DesbanearUsuario]: {
            family: ActionFamily.Moderacion,
            schema: UnbanUserSchema,
            helper: 'unbanMember',
            args: [ { property: ModerationProperty.Usuario }, ActionArgument.Server, { property: ModerationProperty.Razon } ],
            writes: true,
            quota: 5,
            setsOff: [ 'usuarioBaneado' ],
            requiresServer: true,
            phrase: 'desbanear al usuario',
            permission: { flag: 'BanMembers', name: 'Banear miembros' }
        },
        [DiscordAction.ExpulsarMiembro]: {
            family: ActionFamily.Moderacion,
            schema: KickMemberSchema,
            helper: 'kickMember',
            args: [ { property: ModerationProperty.Usuario }, ActionArgument.Server, { property: ModerationProperty.Razon } ],
            writes: true,
            quota: 5,
            setsOff: [ 'entradaMiembro' ],
            requiresServer: true,
            phrase: 'expulsar al miembro',
            permission: { flag: 'KickMembers', name: 'Expulsar miembros' }
        },
        [DiscordAction.DarRol]: {
            family: ActionFamily.Moderacion,
            schema: GiveRoleSchema,
            helper: 'giveRole',
            args: [ { property: ModerationProperty.Usuario }, { property: ModerationProperty.Rol }, ActionArgument.Server, { property: ModerationProperty.Razon } ],
            writes: true,
            quota: 30,
            requiresServer: true,
            phrase: 'dar el rol',
            permission: { flag: 'ManageRoles', name: 'Gestionar roles' },
            checks: [ ActionChecks.namesARole ]
        },
        [DiscordAction.QuitarRol]: {
            family: ActionFamily.Moderacion,
            schema: RemoveRoleSchema,
            helper: 'removeRole',
            args: [ { property: ModerationProperty.Usuario }, { property: ModerationProperty.Rol }, ActionArgument.Server, { property: ModerationProperty.Razon } ],
            writes: true,
            quota: 10,
            requiresServer: true,
            phrase: 'quitar el rol',
            permission: { flag: 'ManageRoles', name: 'Gestionar roles' },
            checks: [ ActionChecks.namesARole ]
        },
        [DiscordAction.BorrarRol]: {
            family: ActionFamily.Moderacion,
            schema: DeleteRoleSchema,
            helper: 'deleteRole',
            args: [ { property: ModerationProperty.Rol }, ActionArgument.Server, { property: ModerationProperty.Razon } ],
            writes: true,
            quota: 5,
            setsOff: [ 'rolBorrado' ],
            requiresServer: true,
            phrase: 'borrar el rol',
            permission: { flag: 'ManageRoles', name: 'Gestionar roles' },
            checks: [ ActionChecks.namesARole ]
        },
        [DiscordAction.CrearInvitacion]: {
            family: ActionFamily.Invitacion,
            schema: CreateInviteSchema,
            helper: 'createInvite',
            args: [ { property: ChannelProperty.Canal }, ActionArgument.Body, { property: ChannelProperty.Razon }, ActionArgument.ContextServer ],
            writes: true,
            quota: 10,
            requiresServer: false,
            phrase: 'crear la invitación',
            permission: { flag: 'CreateInstantInvite', name: 'Crear invitación' },
            checks: [ ActionChecks.inviteLimitsInRange ]
        },
        [DiscordAction.ListarInvitaciones]: {
            family: ActionFamily.Invitacion,
            schema: ListInvitesSchema,
            helper: 'listInvites',
            args: [ ActionArgument.Server ],
            writes: false,
            requiresServer: true,
            phrase: 'listar las invitaciones',
            // a read, but the codes let anyone in
            permission: { flag: 'ManageGuild', name: 'Gestionar servidor' }
        },
        [DiscordAction.BorrarInvitacion]: {
            family: ActionFamily.Invitacion,
            schema: DeleteInviteSchema,
            helper: 'deleteInvite',
            args: [ { property: InvitationProperty.Codigo }, ActionArgument.Server, { property: ChannelProperty.Razon } ],
            writes: true,
            quota: 5,
            requiresServer: true,
            phrase: 'borrar la invitación',
            permission: { flag: 'ManageGuild', name: 'Gestionar servidor' }
        }
    } as const satisfies Record<DiscordAction, ActionSpec>;

    /**
     * @returns The row of an action typed as any row (`ActionSpec`), for code that reads a field not every row has.
     */
    public static of (action: DiscordAction): ActionSpec {
        return DiscordActions.rows[action];
    }

    /**
     * @returns The verb of an action (`crear` for `crear canal`), the word its runtime policy is keyed by.
     */
    public static verbOf<A extends DiscordAction> (action: A): ActionVerb<A> {
        return action.slice(0, action.indexOf(' ')) as ActionVerb<A>;
    }

    /**
     * @returns The word that follows the verb (`canal` for `crear canal`).
     */
    public static objectOf (action: DiscordAction): string {
        return action.slice(action.indexOf(' ') + 1);
    }

    /**
     * @returns The action written `<verb> <object>`, or `undefined` when there is none.
     */
    public static find (verb: string, object: string): DiscordAction | undefined {
        const action = `${verb} ${object}`;

        return Object.prototype.hasOwnProperty.call(DiscordActions.rows, action) ? action as DiscordAction : undefined;
    }

    /**
     * @returns Whether `node` is an action that gives back a channel or a list of them.
     */
    public static yieldsChannels (node: DisChordASTNode): node is ActionNode {
        if (node.type !== DisChordTokenType.ACCION) return false;

        const result = DiscordActions.of((node as ActionNode).action).result;

        return result === ActionResult.Canal || result === ActionResult.Canales;
    }

    /**
     * The fields of a schema that go in the API body (or, for a read, the filters): the ones with an `output`.
     * @param schema - The schema of an action.
     */
    public static bodyFields (schema: BDOSchema<DisChordNodeType, DisChordNode>): BDOSchema<DisChordNodeType, DisChordNode>['fields'] {
        return schema.fields.filter(field => field.output !== undefined);
    }

    /**
     * @returns What each action of `family` is called in the message of a runtime error, by verb.
     */
    public static phrasesOf<F extends ActionFamily> (family: F): Readonly<Record<VerbOf<F>, string>> {
        return DiscordActions.byVerb(family, spec => spec.phrase);
    }

    /**
     * @returns How many actions of each kind of `family` that change the server a server allows inside
     * one window, by verb.
     */
    public static quotaOf<F extends ActionFamily> (family: F): Readonly<Record<VerbOf<F, { writes: true }>, number>> {
        return DiscordActions.byVerb(family, spec => spec.quota);
    }

    /**
     * @returns The permission whoever runs a command needs for each action of `family` that names
     * its own, by verb.
     */
    public static permissionsOf<F extends ActionFamily> (family: F): Readonly<Record<VerbOf<F, { permission: ActionPermission }>, ActionPermission>> {
        return DiscordActions.byVerb(family, spec => spec.permission);
    }

    /**
     * What `pick` reads from each row of `family` that has it, keyed by verb in the order of the rows:
     * the order the runtime modules embed it in.
     * @private
     */
    private static byVerb<K extends string, T> (family: ActionFamily, pick: (spec: ActionSpec) => T | undefined): Record<K, T> {
        const table = {} as Record<K, T>;

        (Object.keys(DiscordActions.rows) as DiscordAction[]).forEach(action => {
            const spec = DiscordActions.of(action);
            const value = pick(spec);

            if (spec.family === family && value !== undefined) table[DiscordActions.verbOf(action) as K] = value;
        });

        return table;
    }
}

/** The verbs of the actions of family `F` whose row also has `Having`: deduced from the rows, not from their words. */
export type VerbOf<F extends ActionFamily, Having = unknown> = {
    [A in DiscordAction]: typeof DiscordActions.rows[A] extends { readonly family: F } & Having ? ActionVerb<A> : never
}[DiscordAction];
