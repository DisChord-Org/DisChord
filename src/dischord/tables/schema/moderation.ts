import { BDOSchema, FieldSpec, JSFallback } from "../../../chord/BDOSchema";
import { PrimitiveDataType } from "../../../chord/model/DataType";
import { DiscordAction, ModerationProperty, DisChordNode, DisChordNodeType } from "../../types";
import { SchemaFields } from "./SchemaFields";

/** The target of a moderation block and the reason, which is required: it is the trace left in the audit log. */
const moderationFields = (name: string): FieldSpec[] => [
    SchemaFields.required(ModerationProperty.Usuario),
    SchemaFields.auditReason(name),
    SchemaFields.Server
];

/** `banear miembro { ... }`: `usuario` and `razon` are required; `borrarMensajes` (seconds) is optional. */
export const BanMemberSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.BanearMiembro,
    fields: [
        ...moderationFields(DiscordAction.BanearMiembro),
        SchemaFields.value(ModerationProperty.BorrarMensajes, JSFallback.Undefined, PrimitiveDataType.Numero)
    ]
};

/** `desbanear usuario { ... }`: `usuario` and `razon` are required. */
export const UnbanUserSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.DesbanearUsuario,
    fields: moderationFields(DiscordAction.DesbanearUsuario)
};

/** `expulsar miembro { ... }`: `usuario` and `razon` are required. */
export const KickMemberSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.ExpulsarMiembro,
    fields: moderationFields(DiscordAction.ExpulsarMiembro)
};

/** `dar rol { ... }`: `usuario`, `rol` and `razon` are required. */
export const GiveRoleSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.DarRol,
    fields: [ ...moderationFields(DiscordAction.DarRol), SchemaFields.required(ModerationProperty.Rol) ]
};

/** `quitar rol { ... }`: `usuario`, `rol` and `razon` are required. */
export const RemoveRoleSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.QuitarRol,
    fields: [ ...moderationFields(DiscordAction.QuitarRol), SchemaFields.required(ModerationProperty.Rol) ]
};

/** `borrar rol { ... }`: `rol` and `razon` are required. It is about no user, so it does not take `moderationFields`. */
export const DeleteRoleSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.BorrarRol,
    fields: [ SchemaFields.required(ModerationProperty.Rol), SchemaFields.auditReason(DiscordAction.BorrarRol), SchemaFields.Server ]
};
