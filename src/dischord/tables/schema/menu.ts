import { BDOSchema, JSFallback } from "../../../chord/BDOSchema";
import { PrimitiveDataType } from "../../../chord/model/DataType";
import { DisChordNode, DisChordNodeType } from "../../types";
import { SchemaFields } from "./SchemaFields";

/** How many options a selection menu takes. */
export const MenuOptionLimits = { Min: 1, Max: 25 } as const;

export const MenuSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: 'menu',
    fields: [
        SchemaFields.required('id', PrimitiveDataType.Texto, `Se debe especificar una id en el menú`),
        SchemaFields.required('opciones', undefined, `Un menú necesita 'opciones': opciones [ { etiqueta "..." } ]`),
        SchemaFields.value('ejemplo', JSFallback.Undefined, PrimitiveDataType.Texto),
        SchemaFields.value('minimo', JSFallback.Undefined, PrimitiveDataType.Numero),
        SchemaFields.value('maximo', JSFallback.Undefined, PrimitiveDataType.Numero)
    ]
};

export const MenuOptionSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: 'opcion',
    fields: [
        SchemaFields.required('etiqueta', PrimitiveDataType.Texto, `Cada opción de un menú necesita una etiqueta`),
        SchemaFields.value('valor', JSFallback.Undefined, PrimitiveDataType.Texto),
        SchemaFields.value('descripcion', JSFallback.Undefined, PrimitiveDataType.Texto)
    ]
};
