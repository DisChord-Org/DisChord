import { BDOSchema, FieldKind, JSFallback } from "../../../chord/BDOSchema";
import { PrimitiveDataType } from "../../../chord/model/DataType";
import { DisChordNode, DisChordNodeType } from "../../types";
import { SchemaFields } from "./SchemaFields";

/** Discord's style of a text field, by its Spanish name. */
export const ModalFieldStyles: Readonly<Record<string, number>> = { corto: 1, parrafo: 2 };

export const ModalSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: 'modal',
    fields: [
        SchemaFields.required('id', PrimitiveDataType.Texto, `Se debe especificar una id en el modal`),
        SchemaFields.required('titulo', PrimitiveDataType.Texto, `Se debe especificar el titulo del modal`),
        SchemaFields.required('campos', PrimitiveDataType.BDO, `Un modal necesita al menos un campo en 'campos'`)
    ]
};

export const ModalFieldSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: 'campo',
    fields: [
        SchemaFields.required('etiqueta', PrimitiveDataType.Texto, `Cada campo de un modal necesita una etiqueta`),
        {
            key: 'estilo',
            kind: FieldKind.MappedLiteral,
            mapping: ModalFieldStyles,
            unknownMessage: value => `Estilo de campo inválido: '${value}' (corto o parrafo)`
        },
        SchemaFields.value('requerido', 'true', PrimitiveDataType.Booleano),
        SchemaFields.value('ejemplo', JSFallback.Undefined, PrimitiveDataType.Texto),
        SchemaFields.value('valor', JSFallback.Undefined, PrimitiveDataType.Texto),
        SchemaFields.value('minimo', JSFallback.Undefined, PrimitiveDataType.Numero),
        SchemaFields.value('maximo', JSFallback.Undefined, PrimitiveDataType.Numero)
    ]
};
