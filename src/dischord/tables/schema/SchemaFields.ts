import { FieldKind, FieldSpec, JSFallback } from "../../../chord/BDOSchema";
import { DataType, PrimitiveDataType, UnionDataType } from "../../../chord/model/DataType";
import { ActionProperty } from "../../types/actions";

/**
 * Builders for the fields most blocks are made of (a value that passes through as it is, optional or
 * required), the fields shared by the actions, and the types their values most often take.
 */
export class SchemaFields {
    /** A text or a block: the id of something of Discord or its object (a channel, a server), or an emoji. */
    public static readonly TextOrObject: DataType = UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.BDO ]);

    /** A text or a number, which is written as its text (a name searched for, a color). */
    public static readonly TextOrNumber: DataType = UnionDataType.ofTypes([ PrimitiveDataType.Texto, PrimitiveDataType.Numero ]);

    /** The server an action works on, by id or object: the context's by default. */
    public static readonly Server: FieldSpec = SchemaFields.value(ActionProperty.Servidor, JSFallback.Undefined, SchemaFields.TextOrObject);

    /**
     * An optional field that passes its value through as it is.
     * @param {string} key - The property's key inside the BDO.
     * @param {string} defaultValue - The JS expression substituted when the field is absent.
     * @param {DataType} [type] - The type the value must have, if it takes only one.
     * @returns {FieldSpec} The field.
     */
    public static value (key: string, defaultValue: string, type?: DataType): FieldSpec {
        return { key, kind: FieldKind.Value, default: defaultValue, type };
    }

    /**
     * An optional field that goes in the object the generator builds from the block (see `FieldSpec.output`).
     * @param {string} key - The property's key inside the BDO.
     * @param {string} output - Its name in that object.
     * @param {DataType} type - The type the value must have.
     * @returns {FieldSpec} The field.
     */
    public static payload (key: string, output: string, type: DataType): FieldSpec {
        return { ...SchemaFields.value(key, JSFallback.Undefined, type), output };
    }

    /**
     * A field that must be present and passes its value through as it is.
     * @param {string} key - The property's key inside the BDO.
     * @param {DataType} [type] - The type the value must have, if it takes only one.
     * @param {string} [missingMessage] - The message when the field is absent; the validator names the block and the field when it is omitted.
     * @returns {FieldSpec} The field.
     */
    public static required (key: string, type?: DataType, missingMessage?: string): FieldSpec {
        return { key, kind: FieldKind.Value, required: true, missingMessage, type };
    }

    /**
     * The reason of a destructive action, which is required: it is the trace left in the audit log.
     * @param {string} block - The name of the block (`borrar canal`).
     * @returns {FieldSpec} The field.
     */
    public static auditReason (block: string): FieldSpec {
        const key = ActionProperty.Razon;
        return SchemaFields.required(key, PrimitiveDataType.Texto, `En '${block}' se esperaba '${key}': queda en el registro de auditoría.`);
    }
}
