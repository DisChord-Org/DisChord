import { ArrayDataType, ClassDataType, PrimitiveDataType, UnionDataType } from "../../../chord/model/DataType";
import { CoreLibMember } from "../../../chord/corelib/corelib.types";
import { CoreLibMembers } from "../../../chord/corelib/CoreLibMembers";
import { ClassesEnum } from "../../../chord/corelib/classes/ClassesEnum";

/**
 * The data a server member has beyond its user: the role ids it holds and its boost state.
 * `roles` is translated at compile time to `_roles`, the member's own role list without `@everyone`,
 * because Seyfert already has a `roles` getter returning an object; a prototype getter of the same
 * name would hide it and break Seyfert's own role operations. `premiumDesde` and `esImpulsor` are
 * patched onto `GuildMember` at runtime, where no such collision exists.
 * @type {Record<string, CoreLibMember>}
 */
export const memberData: Record<string, CoreLibMember> = {
    roles: CoreLibMembers.property('_roles', ArrayDataType.of(PrimitiveDataType.Texto), 'Identificadores de los roles del miembro, sin @everyone.'),
    premiumDesde: CoreLibMembers.property('premiumSince', UnionDataType.ofTypes([ ClassDataType.of(ClassesEnum.Fecha), PrimitiveDataType.Indefinido ]), 'Fecha desde la que el miembro impulsa el servidor, si lo hace.', { runtime: true }),
    esImpulsor: CoreLibMembers.property('premiumSince', PrimitiveDataType.Booleano, 'Indica si el miembro impulsa el servidor.', { runtime: true })
};

/**
 * The methods a server member has of its own, beyond its user. `tieneRol` is patched at runtime
 * because it is called on members of any variable name and from receivers without a known type.
 * @type {Record<string, CoreLibMember>}
 */
export const memberMethods: Record<string, CoreLibMember> = {
    tieneRol: CoreLibMembers.method('_roles.includes(rol)', PrimitiveDataType.Booleano, [ CoreLibMembers.text('rol') ], 'Indica si el miembro tiene el rol indicado; @everyone no cuenta.', { runtime: true, checksArguments: true })
};
