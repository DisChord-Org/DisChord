import { AnyDataType, ClassDataType } from "../../model/DataType";
import { ClassesEnum } from "./ClassesEnum";

export const promesaClass = {
    receiver: ClassDataType.of(ClassesEnum.Promesa),
    native: 'Promise',
    constructs: 'Promise',
    methods: {
        todas: {
            transpile: 'Promise.all',
            returns: AnyDataType.Any,
            static: true,
            async: true,
            params: [
                {
                    name: 'promesas',
                    type: AnyDataType.Any
                }
            ],
            doc: 'Espera a todas las promesas y devuelve la lista de resultados.'
        },
        todasResueltas: {
            transpile: 'Promise.allSettled',
            returns: AnyDataType.Any,
            static: true,
            async: true,
            params: [
                {
                    name: 'promesas',
                    type: AnyDataType.Any
                }
            ],
            doc: 'Espera a que todas terminen y devuelve el estado de cada una.'
        },
        primera: {
            transpile: 'Promise.race',
            returns: AnyDataType.Any,
            static: true,
            async: true,
            params: [
                {
                    name: 'promesas',
                    type: AnyDataType.Any
                }
            ],
            doc: 'Devuelve el resultado de la primera promesa en terminar.'
        },
        cualquiera: {
            transpile: 'Promise.any',
            returns: AnyDataType.Any,
            static: true,
            async: true,
            params: [
                {
                    name: 'promesas',
                    type: AnyDataType.Any
                }
            ],
            doc: 'Devuelve el resultado de la primera promesa que se cumpla.'
        },
        resolver: {
            transpile: 'Promise.resolve',
            returns: AnyDataType.Any,
            static: true,
            async: true,
            params: [
                {
                    name: 'valor',
                    type: AnyDataType.Any,
                    optional: true
                }
            ],
            doc: 'Crea una promesa ya cumplida con el valor.'
        },
        rechazar: {
            transpile: 'Promise.reject',
            returns: AnyDataType.Any,
            static: true,
            async: true,
            params: [
                {
                    name: 'motivo',
                    type: AnyDataType.Any,
                    optional: true
                }
            ],
            doc: 'Crea una promesa ya rechazada con el motivo.'
        },
        luego: {
            transpile: 'then',
            returns: ClassDataType.of(ClassesEnum.Promesa),
            params: [
                {
                    name: 'alCumplirse',
                    type: AnyDataType.Any
                },
                {
                    name: 'alRechazarse',
                    type: AnyDataType.Any,
                    optional: true
                }
            ],
            doc: 'Ejecuta la función con el resultado cuando la promesa se cumpla y devuelve una nueva promesa, sin esperarla.'
        },
        capturar: {
            transpile: 'catch',
            returns: ClassDataType.of(ClassesEnum.Promesa),
            params: [
                {
                    name: 'alRechazarse',
                    type: AnyDataType.Any
                }
            ],
            doc: 'Ejecuta la función con el motivo si la promesa se rechaza y devuelve una nueva promesa, sin esperarla.'
        },
        finalmente: {
            transpile: 'finally',
            returns: ClassDataType.of(ClassesEnum.Promesa),
            params: [
                {
                    name: 'accion',
                    type: AnyDataType.Any
                }
            ],
            doc: 'Ejecuta la función cuando la promesa termine, se cumpla o se rechace, y devuelve una nueva promesa, sin esperarla.'
        }
    }
} as const;
