import { corelib, DisChordClassesEnum } from "../corelib.data";
import { memberData } from "../classes/memberData";
import { ExtensionModules } from "./ExtensionModules";
import { SharedModule } from "../../../chord/model/SharedModule";

/**
 * Spanish property name -> the real Seyfert member it reads, taken from the runtime properties of
 * `memberData`. Only those are here: the user data has its own module, and `roles` is translated at
 * compile time to `_roles`, since patching a `roles` getter on `GuildMember` would hide Seyfert's
 * own role manager.
 * @type {Readonly<Record<string, string>>}
 */
export const memberPropertyNames: Readonly<Record<string, string>> = Object.fromEntries(
    Object.entries(memberData)
        .filter(([, member]) => member.runtime)
        .map(([spanish, member]) => [ spanish, member.transpile ])
);

/**
 * A shared module: its `path`, relative to the project's `dist` directory, where `CompileCommand` writes it,
 * and its `content`.
 *
 * Raw JavaScript string content for the shared runtime module that patches Seyfert's `GuildMember`
 * prototype with the Spanish members of a member that see no user data: `premiumDesde`,
 * `esImpulsor` and the method `tieneRol`. It exists for the same reason `userExtensionsModule`
 * does: the variable holding a member can be called anything, and a receiver without a known type
 * has to read the Spanish names without a compile-time translation.
 * @type {SharedModule}
 */
export const memberExtensionsModule: SharedModule = ExtensionModules.create({
    path: 'lib/memberExtensions.js',
    targets: [ { className: 'GuildMember', receiver: 'this' } ],
    mapName: 'memberAccessors',
    receiver: 'm',
    names: memberPropertyNames,
    methods: corelib.classes[DisChordClassesEnum.Miembro].methods,
    after: `    memberAccessors.set('premiumDesde', (m) => {
        if (!m.premiumSince) return undefined;

        const date = new Date(m.premiumSince);
        return Number.isNaN(date.getTime()) ? undefined : date;
    });

    memberAccessors.set('esImpulsor', (m) => Boolean(m.premiumSince));`
});
