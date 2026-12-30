import { OptionalTypes } from "./OptionalTypes";
import { PrimitiveDataType } from "../../../chord/model/DataType";
import { PrimitiveType } from "../../../chord/model/types";
import { CoreLibMember } from "../../../chord/corelib/corelib.types";
import { CoreLibMembers } from "../../../chord/corelib/CoreLibMembers";

/**
 * The data of a Seyfert `User` under Spanish names. A `GuildMember` shares these through its `user`:
 * the runtime module patches it with these same getters, delegating to `this.user`; its own roles and
 * boost data live in `memberData`. Every member is `runtime` (see the note on `Usuario`).
 * @type {Record<string, CoreLibMember>}
 */
export const userData: Record<string, CoreLibMember> = {
    nombre: CoreLibMembers.property('username', PrimitiveDataType.Texto, 'Nombre de usuario.', { runtime: true }),
    nombreGlobal: CoreLibMembers.property('globalName', OptionalTypes.of(PrimitiveType.Texto), 'Nombre visible global del usuario, si lo tiene.', { runtime: true }),
    etiqueta: CoreLibMembers.property('tag', PrimitiveDataType.Texto, 'Etiqueta completa del usuario.', { runtime: true }),
    discriminador: CoreLibMembers.property('discriminator', PrimitiveDataType.Texto, 'Discriminador del usuario.', { runtime: true }),
    insignias: CoreLibMembers.property('publicFlags', OptionalTypes.of(PrimitiveType.Numero), 'Insignias públicas del usuario, como número de banderas.', { runtime: true }),
    esBot: CoreLibMembers.property('bot', OptionalTypes.of(PrimitiveType.Booleano), 'Indica si el usuario es un bot.', { runtime: true }),
    esSistema: CoreLibMembers.property('system', OptionalTypes.of(PrimitiveType.Booleano), 'Indica si el usuario es del sistema de Discord.', { runtime: true }),
    avatarUrl: CoreLibMembers.property('avatarURL()', PrimitiveDataType.Texto, 'URL del avatar del usuario.', { runtime: true }),
    bannerUrl: CoreLibMembers.property('bannerURL()', OptionalTypes.of(PrimitiveType.Texto), 'URL del banner del usuario, si tiene.', { runtime: true }),
    colorPerfil: CoreLibMembers.property('accentColor', OptionalTypes.of(PrimitiveType.Numero), 'Color del perfil del usuario, si lo tiene.', { runtime: true }),
    tipoPremium: CoreLibMembers.property('premiumType', OptionalTypes.of(PrimitiveType.Numero), 'Tipo de suscripción premium del usuario, si la tiene.', { runtime: true })
};
