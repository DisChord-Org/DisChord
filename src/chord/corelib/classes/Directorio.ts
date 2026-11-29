import { ArrayDataType, PrimitiveDataType, VoidDataType } from "../../model/DataType";

const ruta = { name: 'ruta', type: PrimitiveDataType.Texto } as const;

export const directorioClass = {
    methods: {
        listar: {
            transpile: 'chordListarDirectorio',
            returns: ArrayDataType.of(PrimitiveDataType.Texto),
            static: true,
            async: true,
            params: [ ruta ],
            doc: 'Devuelve los nombres de lo que hay dentro del directorio.'
        },
        crear: {
            transpile: 'chordCrearDirectorio',
            returns: VoidDataType.Void,
            static: true,
            async: true,
            params: [ ruta ],
            doc: 'Crea el directorio y las carpetas que falten hasta él; no hace nada si ya existe.'
        },
        existe: {
            transpile: 'chordExisteDirectorio',
            returns: PrimitiveDataType.Booleano,
            static: true,
            async: true,
            params: [ ruta ],
            doc: 'Indica si existe un directorio en esa ruta.'
        }
    }
} as const;
