import { AnyDataType, ClassDataType } from "../../model/DataType";
import { ClassesEnum } from "./ClassesEnum";
import { CoreLibMembers } from "../CoreLibMembers";

export const promesaClass = {
    receiver: ClassDataType.of(ClassesEnum.Promesa),
    native: 'Promise',
    constructs: 'Promise',
    methods: {
        todas: CoreLibMembers.staticMethod('Promise.all', AnyDataType.Any, [ CoreLibMembers.any('promesas') ], 'Espera a todas las promesas y devuelve la lista de resultados.', { async: true }),
        todasResueltas: CoreLibMembers.staticMethod('Promise.allSettled', AnyDataType.Any, [ CoreLibMembers.any('promesas') ], 'Espera a que todas terminen y devuelve el estado de cada una.', { async: true }),
        primera: CoreLibMembers.staticMethod('Promise.race', AnyDataType.Any, [ CoreLibMembers.any('promesas') ], 'Devuelve el resultado de la primera promesa en terminar.', { async: true }),
        cualquiera: CoreLibMembers.staticMethod('Promise.any', AnyDataType.Any, [ CoreLibMembers.any('promesas') ], 'Devuelve el resultado de la primera promesa que se cumpla.', { async: true }),
        resolver: CoreLibMembers.staticMethod('Promise.resolve', AnyDataType.Any, [ CoreLibMembers.any('valor', { optional: true }) ], 'Crea una promesa ya cumplida con el valor.', { async: true }),
        rechazar: CoreLibMembers.staticMethod('Promise.reject', AnyDataType.Any, [ CoreLibMembers.any('motivo', { optional: true }) ], 'Crea una promesa ya rechazada con el motivo.', { async: true })
    }
} as const;
