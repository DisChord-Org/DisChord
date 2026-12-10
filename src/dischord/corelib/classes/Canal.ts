import { OptionalTypes } from "./OptionalTypes";
import { CoreLibClass } from "../../../chord/corelib/corelib.types";
import { ClassDataType, PrimitiveDataType } from "../../../chord/model/DataType";
import { PrimitiveType } from "../../../chord/model/types";
import { ClassesEnum } from "../../../chord/corelib/classes/ClassesEnum";
import { CoreLibMembers } from "../../../chord/corelib/CoreLibMembers";

/**
 * Seyfert channel data under Spanish names, for any channel object: the result of `crear`,
 * `editar`, `borrar`, `obtener canal` or `listar canales`, or a command option typed
 * `opcion "canal"`. Like `Usuario`, patched at runtime onto the real class (every member is
 * `runtime`); `transpile` is the property each getter reads. `id`, `nsfw` and `bitrate` are
 * not here: they are already called that, and a getter of the same name would break the
 * object's construction (see the note on `Usuario`).
 */
export const canalClass: CoreLibClass = {
    methods: {},
    properties: {
        nombre: CoreLibMembers.property('name', OptionalTypes.of(PrimitiveType.Texto), 'Nombre del canal.', { runtime: true }),
        tema: CoreLibMembers.property('topic', OptionalTypes.of(PrimitiveType.Texto), 'Tema del canal, si tiene.', { runtime: true }),
        tipo: CoreLibMembers.property('type', OptionalTypes.of(PrimitiveType.Texto), 'Tipo del canal: texto, voz, categoria, anuncios, escenario, foro o multimedia.', { runtime: true }),
        categoria: CoreLibMembers.property('parentId', OptionalTypes.of(PrimitiveType.Texto), 'Identificador de la categoría que contiene el canal, si está en una.', { runtime: true }),
        posicion: CoreLibMembers.property('position', OptionalTypes.of(PrimitiveType.Numero), 'Posición del canal en la lista de canales.', { runtime: true }),
        modoLento: CoreLibMembers.property('rateLimitPerUser', OptionalTypes.of(PrimitiveType.Numero), 'Segundos que debe esperar un usuario entre mensajes.', { runtime: true }),
        limiteUsuarios: CoreLibMembers.property('userLimit', OptionalTypes.of(PrimitiveType.Numero), 'Máximo de usuarios de un canal de voz, si lo tiene.', { runtime: true }),
        servidor: CoreLibMembers.property('guildId', OptionalTypes.of(PrimitiveType.Texto), 'Identificador del servidor al que pertenece el canal.', { runtime: true }),
        ultimoMensaje: CoreLibMembers.property('lastMessageId', OptionalTypes.of(PrimitiveType.Texto), 'Identificador del último mensaje del canal.', { runtime: true }),
        mencion: CoreLibMembers.property('toString()', PrimitiveDataType.Texto, 'Mención del canal, para escribirla en un mensaje.', { runtime: true }),
        enlace: CoreLibMembers.property('url', PrimitiveDataType.Texto, 'Enlace al canal.', { runtime: true }),
        creadoEn: CoreLibMembers.property('createdAt', ClassDataType.of(ClassesEnum.Fecha), 'Fecha de creación del canal.', { runtime: true })
    }
};
