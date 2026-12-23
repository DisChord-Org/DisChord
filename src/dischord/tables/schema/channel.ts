import { BDOSchema, FieldKind, FieldSpec, JSFallback } from "../../../chord/BDOSchema";
import { DiscordAction, ChannelPayload, ChannelProperty, DisChordNode, DisChordNodeType, OverwriteProperty } from "../../types";
import { ChannelTypes } from "../mappings";
import { ChannelPermissions } from "../mappings/channelPermissions";
import { PrimitiveDataType } from "../../../chord/model/DataType";
import { SchemaFields } from "./SchemaFields";

/**
 * The properties describing a channel, shared by `crear canal` and `editar canal`. Every one is
 * optional here; each action's schema decides which are required. A channel, a category or a
 * server is given by its id or by the object of it, as the runtime reads either.
 */
const ChannelNameField = {
    key: ChannelProperty.Nombre,
    kind: FieldKind.Value,
    default: JSFallback.Undefined,
    output: 'name',
    type: PrimitiveDataType.Texto
} satisfies FieldSpec;

/** The kind of a channel: one of `ChannelTypes`. Also a filter of `listar canales`. */
const ChannelKindField = {
    key: 'tipo',
    kind: FieldKind.MappedLiteral,
    mapping: ChannelTypes,
    default: JSFallback.Undefined,
    output: 'type',
    invalidMessage: `El campo 'tipo' del canal debe ser un TEXTO`,
    unknownMessage: (value: string) => `Tipo de canal inválido: '${value}'. Se admite: ${Object.keys(ChannelTypes).join(' / ')}`
} satisfies FieldSpec;

/** The category a channel is in. Also a filter of `listar canales`. */
const ChannelCategoryField = {
    key: 'categoria',
    kind: FieldKind.Value,
    default: JSFallback.Undefined,
    output: ChannelPayload.Parent,
    type: SchemaFields.TextOrObject
} satisfies FieldSpec;

/** The properties of a channel besides its name, shared by `crear canal` and `editar canal`. */
const ChannelPropertyFields = [
    ChannelKindField,
    {
        key: 'tema',
        kind: FieldKind.Value,
        default: JSFallback.Undefined,
        output: 'topic',
        type: PrimitiveDataType.Texto
    },
    {
        key: 'nsfw',
        kind: FieldKind.Value,
        default: JSFallback.Undefined,
        output: 'nsfw',
        type: PrimitiveDataType.Booleano
    },
    ChannelCategoryField,
    {
        key: 'posicion',
        kind: FieldKind.Value,
        default: JSFallback.Undefined,
        output: 'position',
        type: PrimitiveDataType.Numero
    },
    {
        key: 'modoLento',
        kind: FieldKind.Value,
        default: JSFallback.Undefined,
        output: 'rate_limit_per_user',
        type: PrimitiveDataType.Numero
    },
    {
        key: 'bitrate',
        kind: FieldKind.Value,
        default: JSFallback.Undefined,
        output: 'bitrate',
        type: PrimitiveDataType.Numero
    },
    {
        key: 'limiteUsuarios',
        kind: FieldKind.Value,
        default: JSFallback.Undefined,
        output: 'user_limit',
        type: PrimitiveDataType.Numero
    }
] satisfies FieldSpec[];

/** A list of channel permissions (`permitir`, `denegar`). */
const permissionList = (key: string): FieldSpec => ({
    key,
    kind: FieldKind.MappedList,
    mapping: ChannelPermissions,
    invalidMessage: `'${key}' debe ser una lista de permisos: ${key} [ "verCanal" ]`,
    unknownMessage: (value: string) => `Permiso de canal desconocido: '${value}'. Se admite: ${Object.keys(ChannelPermissions).join(' / ')}. Los permisos de servidor no se pueden poner en un canal.`
});

/** One entry of `permisos`; which of its properties it needs is checked by `ActionChecks.validOverwrites`. */
const OverwriteSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: 'permiso',
    fields: [
        // untyped: a role, a `Usuario`, a `Miembro` or an id; `ActionChecks.validOverwrites` rejects what cannot be any
        SchemaFields.value(OverwriteProperty.Rol, JSFallback.Undefined),
        SchemaFields.value(OverwriteProperty.Miembro, JSFallback.Undefined),
        permissionList(OverwriteProperty.Permitir),
        permissionList(OverwriteProperty.Denegar)
    ]
};

/** `permisos [ { rol ... permitir [...] } ]`, in `crear canal` and `editar canal`. */
const OverwritesList = {
    key: ChannelProperty.Permisos,
    forEachItem: true,
    schema: OverwriteSchema,
    typeMismatchMessage: (foundType: string) => `Cada entrada de 'permisos' es un bloque { rol ... } o { miembro ... }, se recibió '${foundType}'`,
    invalidMessage: `'permisos' debe ser una lista de bloques: permisos [ { rol "..." permitir [ "verCanal" ] } ]`
};

/** `crear canal { ... }`: `nombre` is required; `servidor` falls back to the current one. */
export const CreateChannelSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.CrearCanal,
    fields: [
        SchemaFields.Server,
        { ...ChannelNameField, required: true },
        ...ChannelPropertyFields
    ],
    nested: [ OverwritesList ]
};

/** `editar canal { ... }`: `canal` (the target) is required, everything else optional. */
export const EditChannelSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.EditarCanal,
    fields: [
        SchemaFields.required(ChannelProperty.Canal, SchemaFields.TextOrObject),
        ChannelNameField,
        ...ChannelPropertyFields,
        SchemaFields.value(ChannelProperty.Razon, JSFallback.Undefined, PrimitiveDataType.Texto)
    ],
    nested: [ OverwritesList ]
};

/** `borrar canal { ... }`: only the target and the reason, which is required: it is the trace
 * left in the audit log of a destructive action. */
export const DeleteChannelSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.BorrarCanal,
    fields: [
        SchemaFields.required(ChannelProperty.Canal, SchemaFields.TextOrObject),
        SchemaFields.auditReason(DiscordAction.BorrarCanal)
    ]
};

/**
 * `obtener canal { ... }`: the channel to read, by `id` or by `nombre` (exactly one of them, which
 * its row of `DiscordActions` checks). `tipo` and `categoria` narrow a search by name, and
 * `servidor` is the server it searches in (the context's by default). `nombre` has no `output`:
 * it travels apart from the filters. A name searched for may be a number: the runtime compares
 * it as a text.
 */
export const GetChannelSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.ObtenerCanal,
    fields: [
        SchemaFields.value(ChannelProperty.Id, JSFallback.Undefined, SchemaFields.TextOrObject),
        SchemaFields.value(ChannelNameField.key, JSFallback.Undefined, SchemaFields.TextOrNumber),
        ChannelKindField,
        ChannelCategoryField,
        SchemaFields.Server
    ]
};

/** `listar canales { ... }`: the server (the context's by default) and what to filter by: `tipo`, `categoria`, `nombre` (the whole name) and `nombreContiene` (part of it), names that may be numbers, compared as texts. */
export const ListChannelsSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: DiscordAction.ListarCanales,
    fields: [
        SchemaFields.Server,
        ChannelKindField,
        ChannelCategoryField,
        { ...ChannelNameField, type: SchemaFields.TextOrNumber },
        {
            key: 'nombreContiene',
            kind: FieldKind.Value,
            default: JSFallback.Undefined,
            output: 'nameContains',
            type: SchemaFields.TextOrNumber
        }
    ]
};
