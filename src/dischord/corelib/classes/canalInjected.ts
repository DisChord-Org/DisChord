import { OptionalTypes } from "./OptionalTypes";
import { CoreLibClass } from "../../../chord/corelib/corelib.types";
import { CoreLibMembers } from "../../../chord/corelib/CoreLibMembers";
import { PrimitiveDataType } from "../../../chord/model/DataType";
import { PrimitiveType } from "../../../chord/model/types";

/**
 * The `canal` injected into every command and event: the channel it ran in, under Spanish names.
 * `transpile` is the member of the channel it reads, rewritten at compile time (an alias such as
 * `topico` reads the same member as `tema`).
 */
export const canalInjectedClass: CoreLibClass = {
    injected: true,
    methods: {},
    properties: {
        tema: CoreLibMembers.staticProperty('canal.topic', OptionalTypes.of(PrimitiveType.Texto), 'Tema del canal, si tiene.'),
        modoLento: CoreLibMembers.staticProperty('canal.rateLimitPerUser', OptionalTypes.of(PrimitiveType.Numero), 'Segundos que debe esperar un usuario entre mensajes.'),
        topico: CoreLibMembers.staticProperty('canal.topic', OptionalTypes.of(PrimitiveType.Texto), 'Tema del canal, si tiene.'),
        ratelimit: CoreLibMembers.staticProperty('canal.rateLimitPerUser', OptionalTypes.of(PrimitiveType.Numero), 'Segundos que debe esperar un usuario entre mensajes.'),
        posicion: CoreLibMembers.staticProperty('canal.position', PrimitiveDataType.Numero, 'Posición del canal en la lista de canales.'),
        categoria: CoreLibMembers.staticProperty('canal.parentId', OptionalTypes.of(PrimitiveType.Texto), 'Identificador de la categoría que contiene el canal.'),
        nombre: CoreLibMembers.staticProperty('canal.name', OptionalTypes.of(PrimitiveType.Texto), 'Nombre del canal.'),
        ultimoMensaje: CoreLibMembers.staticProperty('canal.lastMessageId', OptionalTypes.of(PrimitiveType.Texto), 'Identificador del último mensaje del canal.')
    }
};
