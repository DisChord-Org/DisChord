import { BDOSchema, JSFallback } from "../../../chord/BDOSchema";
import { PrimitiveDataType, UnionDataType } from "../../../chord/model/DataType";
import { ChannelProperty, DisChordNode, DisChordNodeType } from "../../types";
import { SchemaFields } from "./SchemaFields";

/**
 * An `enviar mensaje { ... }`'s own plain properties (`boton`/`embed` are resolved separately, by
 * `ButtonVisitor`/`EmbedVisitor`). None is required; `ValidateMessagesRule` checks the keys and the
 * types: `contenido` is a text or a number (the helper sends it as a text) and `canal` the id of one or the channel
 * itself (the helper takes its id). `usuario` has no type: it takes an id, a `Usuario` or a `Miembro`.
 */
export const MessageSchema: BDOSchema<DisChordNodeType, DisChordNode> = {
    name: 'mensaje',
    passthrough: ['boton', 'embed'],
    fields: [
        SchemaFields.value(ChannelProperty.Canal, JSFallback.Undefined, UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.BDO ])),
        SchemaFields.value('usuario', JSFallback.Undefined),
        SchemaFields.value('contenido', JSFallback.Undefined, UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.Numero ]))
    ]
};
