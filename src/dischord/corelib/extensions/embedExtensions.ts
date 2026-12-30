import { DisChordClassesEnum } from "../corelib.data";
import { ExtensionModules } from "./ExtensionModules";
import { SharedModule } from "../../../chord/model/SharedModule";

/**
 * Spanish property name -> the expression over a Seyfert message embed that it reads, taken from
 * the runtime properties of the `EmbedLeido` class of `corelib`. `embedExtensionsModule` below generates
 * its runtime getters straight from this map, and `RequiresEmbedExtensionsRule` scans these names.
 * @type {Readonly<Record<string, string>>}
 */
export const embedPropertyNames: Readonly<Record<string, string>> = ExtensionModules.propertyNamesOf(DisChordClassesEnum.EmbedLeido);

/**
 * A shared module: its `path`, relative to the project's `dist` directory, where `CompileCommand` writes it,
 * and its `content`.
 *
 * Raw JavaScript string content for the shared runtime module that patches Seyfert's
 * `InMessageEmbed` prototype with Spanish-named getters (`embed.titulo`, `embed.imagen`, ...).
 * It exists for the same reason `userExtensionsModule` does: an embed is reached through
 * `mensaje.embeds` and can be held by a variable with any name. `imagen` and `miniatura` give
 * the URL of the image, not Discord's object with its dimensions and proxy URL.
 * @type {SharedModule}
 */
export const embedExtensionsModule: SharedModule = ExtensionModules.create({
    path: 'lib/embedExtensions.js',
    targets: [ { className: 'InMessageEmbed', receiver: 'this' } ],
    mapName: 'embedAccessors',
    receiver: 'e',
    names: embedPropertyNames
});
