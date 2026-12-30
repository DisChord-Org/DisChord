import { OptionalTypes } from "./OptionalTypes";
import { CoreLibClass } from "../../../chord/corelib/corelib.types";
import { ClassDataType, PrimitiveDataType } from "../../../chord/model/DataType";
import { PrimitiveType } from "../../../chord/model/types";
import { DisChordClassesEnum } from "./DisChordClassesEnum";
import { CoreLibMembers } from "../../../chord/corelib/CoreLibMembers";

/**
 * Seyfert embed data under Spanish names, for an embed read from a message (`mensaje.embeds`). Like
 * `Canal`, patched at runtime onto the real class (`InMessageEmbed`; all but `url` are `runtime`);
 * `transpile` is the expression each getter reads. `imagen` and `miniatura` return the link of the
 * image instead of Discord's object with height, width and proxy URL. `url` has no getter: it is
 * already called that in Seyfert, and a getter of the same name would hide the native one. The
 * class is `EmbedLeido` so it does not collide with Seyfert's `Embed` builder or the generated imports.
 */
export const embedLeidoClass: CoreLibClass = {
    receiver: ClassDataType.of(DisChordClassesEnum.EmbedLeido),
    methods: {},
    properties: {
        titulo: CoreLibMembers.property('title', OptionalTypes.of(PrimitiveType.Texto), 'Título del embed, si lo tiene.', { runtime: true }),
        descripcion: CoreLibMembers.property('description', OptionalTypes.of(PrimitiveType.Texto), 'Descripción del embed, si la tiene.', { runtime: true }),
        url: CoreLibMembers.property('url', OptionalTypes.of(PrimitiveType.Texto), 'Enlace del embed, si lo tiene.'),
        imagen: CoreLibMembers.property('image?.url', OptionalTypes.of(PrimitiveType.Texto), 'Enlace de la imagen del embed, si la tiene.', { runtime: true }),
        miniatura: CoreLibMembers.property('thumbnail?.url', OptionalTypes.of(PrimitiveType.Texto), 'Enlace de la miniatura del embed, si la tiene.', { runtime: true })
    }
};
