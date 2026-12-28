import { BDOSchema, JSFallback } from "../../../chord/BDOSchema";
import { PrimitiveDataType } from "../../../chord/model/DataType";
import { DisChordNode, DisChordNodeType } from "../../types";
import { SchemaFields } from "./SchemaFields";

export const ComponentSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: 'componente',
    fields: [
        SchemaFields.value('id', JSFallback.Undefined, PrimitiveDataType.Texto),
        SchemaFields.value('filtro', JSFallback.Undefined, PrimitiveDataType.Booleano),
        SchemaFields.value('comoBot', 'false', PrimitiveDataType.Booleano)
    ]
};
