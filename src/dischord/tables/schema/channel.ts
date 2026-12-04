import { BDOSchema, FieldKind, FieldSpec, JSFallback } from "../../../chord/BDOSchema";
import { ChannelAction, ChannelBlockName, ChannelPayload, ChannelProperty, DisChordNode, DisChordNodeType } from "../../types";
import { ChannelTypes } from "../mappings";
import { PrimitiveDataType, UnionDataType } from "../../../chord/model/DataType";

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
    type: UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.BDO ])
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

/** `crear canal { ... }`: `nombre` is required; `servidor` falls back to the current one. */
export const CreateChannelSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: ChannelBlockName[ChannelAction.Crear],
    fields: [
        {
            key: ChannelProperty.Servidor,
            kind: FieldKind.Value,
            default: JSFallback.Undefined,
            type: UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.BDO ])
        },
        {
            ...ChannelNameField,
            required: true,
            missingMessage: `En '${ChannelBlockName[ChannelAction.Crear]}' se esperaba '${ChannelNameField.key}'.`
        },
        ...ChannelPropertyFields
    ]
};

/** `editar canal { ... }`: `canal` (the target) is required, everything else optional. */
export const EditChannelSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: ChannelBlockName[ChannelAction.Editar],
    fields: [
        {
            key: ChannelProperty.Canal,
            kind: FieldKind.Value,
            required: true,
            missingMessage: `En '${ChannelBlockName[ChannelAction.Editar]}' se esperaba '${ChannelProperty.Canal}'.`,
            type: UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.BDO ])
        },
        ChannelNameField,
        ...ChannelPropertyFields,
        {
            key: ChannelProperty.Razon,
            kind: FieldKind.Value,
            default: JSFallback.Undefined,
            type: PrimitiveDataType.Texto
        }
    ]
};

/** `borrar canal { ... }`: only the target and the reason, which is required: it is the trace
 * left in the audit log of a destructive action. */
export const DeleteChannelSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: ChannelBlockName[ChannelAction.Borrar],
    fields: [
        {
            key: ChannelProperty.Canal,
            kind: FieldKind.Value,
            required: true,
            missingMessage: `En '${ChannelBlockName[ChannelAction.Borrar]}' se esperaba '${ChannelProperty.Canal}'.`,
            type: UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.BDO ])
        },
        {
            key: ChannelProperty.Razon,
            kind: FieldKind.Value,
            required: true,
            missingMessage: `En '${ChannelBlockName[ChannelAction.Borrar]}' se esperaba '${ChannelProperty.Razon}': queda en el registro de auditoría.`,
            type: PrimitiveDataType.Texto
        }
    ]
};

/**
 * `obtener canal { ... }`: the channel to read, by `id` or by `nombre` (exactly one of them, which
 * `ValidateChannelActionsRule` checks). `tipo` and `categoria` narrow a search by name, and
 * `servidor` is the server it searches in (the context's by default). `nombre` has no `output`:
 * it travels apart from the filters. A name searched for may be a number: the runtime compares
 * it as a text.
 */
export const GetChannelSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: ChannelBlockName[ChannelAction.Obtener],
    fields: [
        {
            key: ChannelProperty.Id,
            kind: FieldKind.Value,
            default: JSFallback.Undefined,
            type: UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.BDO ])
        },
        {
            key: ChannelNameField.key,
            kind: FieldKind.Value,
            default: JSFallback.Undefined,
            type: UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.Numero ])
        },
        ChannelKindField,
        ChannelCategoryField,
        {
            key: ChannelProperty.Servidor,
            kind: FieldKind.Value,
            default: JSFallback.Undefined,
            type: UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.BDO ])
        }
    ]
};

/** `listar canales { ... }`: the server (the context's by default) and what to filter by: `tipo`, `categoria`, `nombre` (the whole name) and `nombreContiene` (part of it), names that may be numbers, compared as texts. */
export const ListChannelsSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: ChannelBlockName[ChannelAction.Listar],
    fields: [
        {
            key: ChannelProperty.Servidor,
            kind: FieldKind.Value,
            default: JSFallback.Undefined,
            type: UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.BDO ])
        },
        ChannelKindField,
        ChannelCategoryField,
        { ...ChannelNameField, type: UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.Numero ]) },
        {
            key: 'nombreContiene',
            kind: FieldKind.Value,
            default: JSFallback.Undefined,
            output: 'nameContains',
            type: UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.Numero ])
        }
    ]
};

/** The schema each channel action's block is checked and resolved against. */
export const ChannelActionSchemas: Record<ChannelAction, BDOSchema<DisChordNodeType, DisChordNode>> = {
    [ChannelAction.Crear]: CreateChannelSchema,
    [ChannelAction.Editar]: EditChannelSchema,
    [ChannelAction.Borrar]: DeleteChannelSchema,
    [ChannelAction.Obtener]: GetChannelSchema,
    [ChannelAction.Listar]: ListChannelsSchema
};

