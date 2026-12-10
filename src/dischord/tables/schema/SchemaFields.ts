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
     * A field that must be present and passes its value through as it is.
     * @param {string} key - The property's key inside the BDO.
     * @param {string} missingMessage - The message when the field is absent.
     * @param {DataType} [type] - The type the value must have, if it takes only one.
     * @returns {FieldSpec} The field.
     */
    public static required (key: string, missingMessage: string, type?: DataType): FieldSpec {
        return { key, kind: FieldKind.Value, required: true, missingMessage, type };
    }

    /**
     * The message for a field a block must have and lacks.
     * @param {string} block - The name of the block (`crear canal`).
     * @param {string} key - The property's key inside the BDO.
     * @returns {string} The message.
     */
    public static missingIn (block: string, key: string): string {
        return `En '${block}' se esperaba '${key}'.`;
    }

    /**
     * A field a block must have, with the message that names the block and the field.
     * @param {string} block - The name of the block (`crear canal`).
     * @param {string} key - The property's key inside the BDO.
     * @param {DataType} [type] - The type the value must have, if it takes only one.
     * @returns {FieldSpec} The field.
     */
    public static requiredIn (block: string, key: string, type?: DataType): FieldSpec {
        return SchemaFields.required(key, SchemaFields.missingIn(block, key), type);
    }

    /**
     * The reason of a destructive action, which is required: it is the trace left in the audit log.
     * @param {string} block - The name of the block (`borrar canal`).
     * @returns {FieldSpec} The field.
     */
    public static auditReason (block: string): FieldSpec {
        const key = ActionProperty.Razon;
        return SchemaFields.required(key, `En '${block}' se esperaba '${key}': queda en el registro de auditoría.`, PrimitiveDataType.Texto);
    }
}
