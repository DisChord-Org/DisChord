import { BDOSchema } from "../../../chord/BDOSchema";
import { PrimitiveDataType } from "../../../chord/model/DataType";
import { ChannelProperty, DiscordAction, DisChordNode, DisChordNodeType, InvitationProperty } from "../../types";
import { SchemaFields } from "./SchemaFields";

/** `crear invitacion { ... }`: only `canal` is required. Without the rest, Discord's defaults apply. */
export const CreateInviteSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.CrearInvitacion,
    fields: [
        SchemaFields.required(ChannelProperty.Canal, SchemaFields.TextOrObject),
        SchemaFields.payload(InvitationProperty.Duracion, 'max_age', PrimitiveDataType.Numero),
        SchemaFields.payload(InvitationProperty.UsosMaximos, 'max_uses', PrimitiveDataType.Numero),
        SchemaFields.payload(InvitationProperty.Unica, 'unique', PrimitiveDataType.Booleano),
        SchemaFields.value(ChannelProperty.Razon, 'undefined', PrimitiveDataType.Texto)
    ]
};

/** `listar invitaciones { ... }`: those of `servidor`, or of the server of the context. */
export const ListInvitesSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.ListarInvitaciones,
    fields: [ SchemaFields.Server ]
};

/** `borrar invitacion { ... }`: `codigo` (the code, or an invitation given by the others) and `razon` are required. */
export const DeleteInviteSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.BorrarInvitacion,
    fields: [ SchemaFields.required(InvitationProperty.Codigo), SchemaFields.auditReason(DiscordAction.BorrarInvitacion), SchemaFields.Server ]
};
