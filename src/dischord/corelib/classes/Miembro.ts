import { CoreLibClass } from "../../../chord/corelib/corelib.types";
import { ClassDataType } from "../../../chord/model/DataType";
import { DisChordClassesEnum } from "./DisChordClassesEnum";
import { userData } from "./userData";
import { memberData, memberMethods } from "./memberData";

/**
 * A server member (Seyfert `GuildMember`): the member of a server event, of the member that wrote a
 * message, or of the interaction context. Seyfert's `GuildMember` wraps a `User` by composition, and
 * the runtime module gives it the getters of `Usuario` that read its `user`; on top of those it has
 * its own roles and boost data (`memberData`) and `tieneRol`.
 */
export const miembroClass: CoreLibClass = {
    receiver: ClassDataType.of(DisChordClassesEnum.Miembro),
    methods: memberMethods,
    properties: { ...userData, ...memberData }
};
