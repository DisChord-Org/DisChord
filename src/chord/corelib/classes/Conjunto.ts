import { AnyDataType, ClassDataType, PrimitiveDataType, VoidDataType } from "../../model/DataType";
import { ClassesEnum } from "./ClassesEnum";
import { CoreLibMembers } from "../CoreLibMembers";

/**
 * `tiene`, `borrar` and `limpiar` share their names with members of `Texto`, `Lista` or
 * `Mapa`. With a receiver of known type (`nuevo Conjunto()`, a typed variable) the class is
 * resolved from it; with an unknown one, such as a function parameter, the call is dispatched at
 * run time through a runtime helper that picks the member from the receiver (see
 * `CoreLibDispatch.resolveUnknownDispatch`).
 */
export const conjuntoClass = {
    receiver: ClassDataType.of(ClassesEnum.Conjunto),
    native: 'Set',
    constructs: 'Set',
    methods: {
        agregar: CoreLibMembers.method('add', ClassDataType.of(ClassesEnum.Conjunto), [ CoreLibMembers.any('valor') ], 'Agrega un valor y devuelve el conjunto.'),
        tiene: CoreLibMembers.method('has', PrimitiveDataType.Booleano, [ CoreLibMembers.any('valor') ], 'Indica si el conjunto contiene el valor.'),
        borrar: CoreLibMembers.method('delete', PrimitiveDataType.Booleano, [ CoreLibMembers.any('valor') ], 'Quita el valor y devuelve si estaba.'),
        limpiar: CoreLibMembers.method('clear', VoidDataType.Void, [], 'Quita todos los valores.'),
        claves: CoreLibMembers.method('keys', AnyDataType.Any, [], 'Lo mismo que valores: un conjunto no tiene claves aparte.'),
        valores: CoreLibMembers.method('values', AnyDataType.Any, [], 'Iterador con los valores del conjunto.'),
        entradas: CoreLibMembers.method('entries', AnyDataType.Any, [], 'Iterador de pares valor y valor, como los de un mapa.'),
        paraCada: CoreLibMembers.method('forEach', VoidDataType.Void, [ CoreLibMembers.any('accion') ], 'Ejecuta la función con cada valor.')
    },
    properties: {
        tamano: CoreLibMembers.property('size', PrimitiveDataType.Numero, 'Cantidad de valores del conjunto.')
    }
} as const;
