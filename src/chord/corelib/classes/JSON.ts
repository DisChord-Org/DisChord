import { AnyDataType, PrimitiveDataType } from "../../model/DataType";
import { CoreLibMembers } from "../CoreLibMembers";

export const jsonClass = {
    methods: {
        leer: CoreLibMembers.staticMethod('JSON.parse', AnyDataType.Any, [ CoreLibMembers.text('texto') ], 'Convierte un texto JSON en un valor.'),
        escribir: CoreLibMembers.staticMethod('JSON.stringify', PrimitiveDataType.Texto, [
            CoreLibMembers.any('valor'),
            CoreLibMembers.any('reemplazo', { optional: true }),
            CoreLibMembers.number('espacios', { optional: true })
        ], 'Convierte un valor en un texto JSON.')
    }
} as const;
