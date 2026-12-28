import { BDOSchema, FieldKind, JSFallback } from "../../../chord/BDOSchema";
import { PrimitiveDataType } from "../../../chord/model/DataType";
import { DisChordNode, DisChordNodeType } from "../../types";
import { EmbedColors } from "../mappings";
import { SchemaFields } from "./SchemaFields";

/** Discord's spacing of a separator, by its Spanish name. */
export const SeparatorSpacings: Readonly<Record<string, number>> = { pequeno: 1, grande: 2 };

export const ContainerSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: 'contenedor',
    fields: [
        {
            key: 'color',
            kind: FieldKind.NamedValue,
            mapping: EmbedColors,
            default: JSFallback.Empty,
            type: SchemaFields.TextOrNumber,
            unknownMessage: value => `Color de contenedor desconocido: '${value}'. Se admite: ${Object.keys(EmbedColors).join(' / ')}. Para otro color, pasa un número o una variable.`
        },
        SchemaFields.value('spoiler', JSFallback.Empty, PrimitiveDataType.Booleano),
        SchemaFields.required('bloques', undefined, `Un contenedor necesita 'bloques': bloques [ { texto "..." } ]`)
    ]
};

/** One entry of `bloques`: what it is is told by its main property. */
export const ContainerBlockSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: 'bloque',
    fields: [
        SchemaFields.value('texto', JSFallback.Undefined),
        SchemaFields.value('miniatura', JSFallback.Undefined, PrimitiveDataType.Texto),
        SchemaFields.value('boton', JSFallback.Undefined),
        SchemaFields.value('botones', JSFallback.Undefined),
        SchemaFields.value('menu', JSFallback.Undefined),
        SchemaFields.value('galeria', JSFallback.Undefined),
        SchemaFields.value('separador', JSFallback.Undefined, PrimitiveDataType.Booleano),
        {
            key: 'separacion',
            kind: FieldKind.MappedLiteral,
            mapping: SeparatorSpacings,
            unknownMessage: value => `Separación inválida: '${value}' (pequeno o grande)`
        }
    ]
};
