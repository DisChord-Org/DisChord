import { AnyDataType, ArrayDataType, PrimitiveDataType } from "../../model/DataType";
import { CoreLibMembers } from "../CoreLibMembers";

export const aleatorioClass = {
    methods: {
        elegir: CoreLibMembers.staticMethod('chordElegir', AnyDataType.Any, [ CoreLibMembers.any('lista') ], 'Elige un elemento al azar de la lista.'),
        mezclar: CoreLibMembers.staticMethod('chordMezclar', ArrayDataType.AnyList, [ CoreLibMembers.any('lista') ], 'Devuelve una copia de la lista con el orden al azar.'),
        entre: CoreLibMembers.staticMethod('chordEntre', PrimitiveDataType.Numero, [
            CoreLibMembers.number('minimo'),
            CoreLibMembers.number('maximo')
        ], 'Número entero al azar entre dos valores, ambos incluidos.')
    }
} as const;
