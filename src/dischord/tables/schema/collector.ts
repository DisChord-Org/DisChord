import { BDOSchema, JSFallback } from "../../../chord/BDOSchema";
import { PrimitiveDataType } from "../../../chord/model/DataType";
import { DisChordNode, DisChordNodeType } from "../../types";
import { SchemaFields } from "./SchemaFields";

/**
 * A `recolector`'s own behavioral properties — each a reference to a `funcion` declared elsewhere,
 * never inline code (see `CollectorVisitor`'s own doc comment), except `tiempo`, the milliseconds
 * without a press before it stops. None are required or closed-vocabulary; `ValidateCollectorRule`
 * checks the keys and that `tiempo` is a number.
 */
export const CollectorSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: 'recolector',
    passthrough: ['alPulsarId'],
    fields: [
        SchemaFields.value('filtro', JSFallback.Empty),
        SchemaFields.value('tiempo', '60000', PrimitiveDataType.Numero),
        SchemaFields.value('alFinalizar', JSFallback.Empty)
    ]
};
