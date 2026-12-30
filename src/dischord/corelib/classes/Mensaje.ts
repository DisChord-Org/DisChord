import { OptionalTypes } from "./OptionalTypes";
import { CoreLibClass } from "../../../chord/corelib/corelib.types";
import { ArrayDataType, ClassDataType, PrimitiveDataType, UnionDataType, VoidDataType } from "../../../chord/model/DataType";
import { PrimitiveType } from "../../../chord/model/types";
import { DisChordClassesEnum } from "./DisChordClassesEnum";
import { ClassesEnum } from "../../../chord/corelib/classes/ClassesEnum";
import { CoreLibMembers } from "../../../chord/corelib/CoreLibMembers";

/**
 * Seyfert message data under Spanish names, for the message of an event or of a reply
 * (`Message` and `WebhookMessage`, which share `BaseMessage`). Like `Usuario`, patched at runtime
 * onto the real class (all but `embeds` are `runtime`); `transpile` is the expression each getter
 * reads. `embeds` is already called that in Seyfert and its `BaseMessage` constructor assigns it,
 * so it has no getter: it is read as is, and its items are `EmbedLeido` objects.
 *
 * Its methods are patched the same way: `transpile` is the Seyfert call each one makes on the message,
 * written over the names of its `params`. They are `async` and have their arguments checked. `responder`
 * writes to the channel with a reference to the message, as `Message.reply` does, since a
 * `WebhookMessage` (what a slash command sends) has no `reply`.
 */
export const mensajeClass: CoreLibClass = {
    receiver: ClassDataType.of(DisChordClassesEnum.Mensaje),
    methods: {
        borrar: CoreLibMembers.method('delete(razon)', VoidDataType.Void, [ CoreLibMembers.text('razon', { optional: true }) ], 'Borra el mensaje. La razón queda en el registro de auditoría.', { runtime: true, async: true, checksArguments: true }),
        editar: CoreLibMembers.method(
            'edit({ content: contenido })',
            ClassDataType.of(DisChordClassesEnum.Mensaje),
            [ CoreLibMembers.text('contenido') ],
            'Cambia el texto del mensaje (solo si es del bot).',
            { runtime: true, async: true, checksArguments: true }
        ),
        reaccionar: CoreLibMembers.method('react(emoji)', VoidDataType.Void, [ CoreLibMembers.text('emoji') ], 'Añade al mensaje una reacción del bot.', { runtime: true, async: true, checksArguments: true }),
        responder: CoreLibMembers.method(
            'client.messages.write(this.channelId, { content: contenido, message_reference: { message_id: this.id, channel_id: this.channelId, guild_id: this.guildId } })',
            ClassDataType.of(DisChordClassesEnum.Mensaje),
            [ CoreLibMembers.text('contenido') ],
            'Responde al mensaje con un texto.',
            { runtime: true, async: true, checksArguments: true }
        )
    },
    properties: {
        contenido: CoreLibMembers.property('content', PrimitiveDataType.Texto, 'Texto del mensaje.', { runtime: true }),
        autor: CoreLibMembers.property('author', ClassDataType.of(DisChordClassesEnum.Usuario), 'Usuario que escribió el mensaje.', { runtime: true }),
        miembro: CoreLibMembers.property('member', UnionDataType.ofTypes([ClassDataType.of(DisChordClassesEnum.Miembro), PrimitiveDataType.Indefinido]), 'Miembro del servidor que escribió el mensaje, si lo hay.', { runtime: true }),
        canalId: CoreLibMembers.property('channelId', PrimitiveDataType.Texto, 'Identificador del canal del mensaje.', { runtime: true }),
        servidorId: CoreLibMembers.property('guildId', OptionalTypes.of(PrimitiveType.Texto), 'Identificador del servidor del mensaje, si lo tiene.', { runtime: true }),
        enlace: CoreLibMembers.property('url', PrimitiveDataType.Texto, 'Enlace al mensaje.', { runtime: true }),
        fijado: CoreLibMembers.property('pinned', PrimitiveDataType.Booleano, 'Indica si el mensaje está fijado.', { runtime: true }),
        adjuntos: CoreLibMembers.property('attachments.map(adjunto => adjunto.url)', ArrayDataType.of(PrimitiveDataType.Texto), 'Enlaces de los archivos adjuntos del mensaje.', { runtime: true }),
        menciones: CoreLibMembers.property('mentions.users', ArrayDataType.of(ClassDataType.of(DisChordClassesEnum.Usuario)), 'Usuarios mencionados en el mensaje.', { runtime: true }),
        embeds: CoreLibMembers.property('embeds', ArrayDataType.of(ClassDataType.of(DisChordClassesEnum.EmbedLeido)), 'Embeds del mensaje.'),
        fecha: CoreLibMembers.property('createdAt', ClassDataType.of(ClassesEnum.Fecha), 'Fecha de creación del mensaje.', { runtime: true }),
        autorInteraccion: CoreLibMembers.property('interactionMetadata', UnionDataType.ofTypes([ClassDataType.of(DisChordClassesEnum.Usuario), PrimitiveDataType.Indefinido]), 'Usuario que hizo la interacción asociada al mensaje, si la hay.', { runtime: true })
    }
};
