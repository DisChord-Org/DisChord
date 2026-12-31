import { OptionalTypes } from "./OptionalTypes";
import { CoreLibClass } from "../../../chord/corelib/corelib.types";
import { CoreLibMembers } from "../../../chord/corelib/CoreLibMembers";
import { AnyDataType, ArrayDataType, PrimitiveDataType, VoidDataType } from "../../../chord/model/DataType";
import { PrimitiveType } from "../../../chord/model/types";

/**
 * The `cliente` injected into every command and event: the Seyfert client, with the members the
 * language offers on it.
 */
export const clienteClass: CoreLibClass = {
    injected: true,
    methods: {
        emitir: CoreLibMembers.staticMethod('cliente.events.runEvent', VoidDataType.Void, [
            CoreLibMembers.text('nombre'),
            CoreLibMembers.any('destinatario'),
            CoreLibMembers.any('paquete'),
            CoreLibMembers.number('fragmento'),
            CoreLibMembers.param('usarCache', PrimitiveDataType.Booleano, { optional: true })
        ], 'Reproduce un paquete de la puerta de enlace a través de los manejadores de eventos: recibe el nombre del evento de Discord (p. ej. "MESSAGE_CREATE"), el cliente, el paquete en bruto, el fragmento (shard) y, opcionalmente, si debe actualizar la caché. Devuelve una promesa.'),
        servidores: CoreLibMembers.staticMethod('cliente.servidores', ArrayDataType.of(AnyDataType.Any), [], 'Todos los servidores en los que está el bot, cada uno con su id y su nombre.', { async: true })
    },
    properties: {
        id: CoreLibMembers.staticProperty('cliente.me.id', PrimitiveDataType.Texto, 'Identificador del bot.'),
        nombre: CoreLibMembers.staticProperty('cliente.me.username', PrimitiveDataType.Texto, 'Nombre de usuario del bot.'),
        avatar: CoreLibMembers.staticProperty('cliente.me.avatar', OptionalTypes.of(PrimitiveType.Texto), 'Hash del avatar del bot, si tiene.'),
        avatarUrl: CoreLibMembers.staticProperty('cliente.me.avatarUrl', PrimitiveDataType.Texto, 'URL del avatar del bot.'),
        ping: CoreLibMembers.staticProperty('cliente.gateway.latency', PrimitiveDataType.Numero, 'Latencia con la puerta de enlace, en milisegundos.')
    }
};
