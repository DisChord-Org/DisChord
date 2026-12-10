import { AnyDataType, ClassDataType, PrimitiveDataType, VoidDataType } from "../../model/DataType";
import { ClassesEnum } from "./ClassesEnum";
import { CoreLibMembers } from "../CoreLibMembers";

export const mapaClass = {
    receiver: ClassDataType.of(ClassesEnum.Mapa),
    native: 'Map',
    constructs: 'Map',
    methods: {
        obtener: CoreLibMembers.method('get', AnyDataType.Any, [ CoreLibMembers.any('clave') ], 'Devuelve el valor guardado para la clave.'),
        poner: CoreLibMembers.method('set', ClassDataType.of(ClassesEnum.Mapa), [ CoreLibMembers.any('clave'), CoreLibMembers.any('valor') ], 'Guarda un valor para la clave y devuelve el mapa.'),
        tiene: CoreLibMembers.method('has', PrimitiveDataType.Booleano, [ CoreLibMembers.any('clave') ], 'Indica si hay un valor para la clave.'),
        borrar: CoreLibMembers.method('delete', PrimitiveDataType.Booleano, [ CoreLibMembers.any('clave') ], 'Borra la clave y devuelve si existía.'),
        limpiar: CoreLibMembers.method('clear', VoidDataType.Void, [], 'Borra todas las claves.'),
        claves: CoreLibMembers.method('keys', AnyDataType.Any, [], 'Iterador con las claves del mapa.'),
        valores: CoreLibMembers.method('values', AnyDataType.Any, [], 'Iterador con los valores del mapa.'),
        entradas: CoreLibMembers.method('entries', AnyDataType.Any, [], 'Iterador de pares clave y valor.'),
        paraCada: CoreLibMembers.method('forEach', VoidDataType.Void, [ CoreLibMembers.any('accion') ], 'Ejecuta la función con cada valor y su clave.')
    },
    properties: {
        tamano: CoreLibMembers.property('size', PrimitiveDataType.Numero, 'Cantidad de claves del mapa.')
    }
} as const;
