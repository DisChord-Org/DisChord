import { ArrayDataType, PrimitiveDataType } from "../../model/DataType";
import { CoreLibMembers } from "../CoreLibMembers";

export const bdoClass = {
    receiver: PrimitiveDataType.BDO,
    methods: {
        claves: CoreLibMembers.staticMethod('Object.keys', ArrayDataType.of(PrimitiveDataType.Texto), [ CoreLibMembers.any('objeto') ], 'Lista con los nombres de los campos del objeto.'),
        valores: CoreLibMembers.staticMethod('Object.values', ArrayDataType.AnyList, [ CoreLibMembers.any('objeto') ], 'Lista con los valores de los campos del objeto.'),
        entradas: CoreLibMembers.staticMethod('Object.entries', ArrayDataType.AnyList, [ CoreLibMembers.any('objeto') ], 'Lista de pares nombre y valor de los campos del objeto.'),
        unir: CoreLibMembers.staticMethod('Object.assign', PrimitiveDataType.BDO, [
            CoreLibMembers.any('destino'),
            CoreLibMembers.any('fuentes', { rest: true })
        ], 'Copia los campos de las fuentes en el destino y lo devuelve.'),
        congelar: CoreLibMembers.staticMethod('Object.freeze', PrimitiveDataType.BDO, [ CoreLibMembers.any('objeto') ], 'Impide cambiar el objeto y lo devuelve.'),
        desdeEntradas: CoreLibMembers.staticMethod('Object.fromEntries', PrimitiveDataType.BDO, [ CoreLibMembers.any('entradas') ], 'Crea un objeto a partir de una lista de pares nombre y valor.'),
        tienePropia: CoreLibMembers.staticMethod('Object.hasOwn', PrimitiveDataType.Booleano, [ CoreLibMembers.any('objeto'), CoreLibMembers.text('clave') ], 'Indica si el objeto tiene el campo como propio.')
    }
} as const;
