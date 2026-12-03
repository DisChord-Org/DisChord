import { PrimitiveDataType, VoidDataType } from "../../model/DataType";

export const archivoClass = {
    methods: {
        leer: {
            transpile: 'chordLeerArchivo',
            returns: PrimitiveDataType.Texto,
            static: true,
            async: true,
            params: [
                {
                    name: 'ruta',
                    type: PrimitiveDataType.Texto
                }
            ],
            doc: 'Lee el archivo y devuelve su contenido como texto (UTF-8).'
        },
        escribir: {
            transpile: 'chordEscribirArchivo',
            returns: VoidDataType.Void,
            static: true,
            async: true,
            params: [
                {
                    name: 'ruta',
                    type: PrimitiveDataType.Texto
                },
                {
                    name: 'contenido',
                    type: PrimitiveDataType.Texto
                }
            ],
            doc: 'Escribe el texto en el archivo, y lo reemplaza si ya existía. Crea las carpetas que falten.'
        },
        agregar: {
            transpile: 'chordAgregarArchivo',
            returns: VoidDataType.Void,
            static: true,
            async: true,
            params: [
                {
                    name: 'ruta',
                    type: PrimitiveDataType.Texto
                },
                {
                    name: 'contenido',
                    type: PrimitiveDataType.Texto
                }
            ],
            doc: 'Añade el texto al final del archivo, y lo crea si no existe.'
        },
        existe: {
            transpile: 'chordExisteArchivo',
            returns: PrimitiveDataType.Booleano,
            static: true,
            async: true,
            params: [
                {
                    name: 'ruta',
                    type: PrimitiveDataType.Texto
                }
            ],
            doc: 'Indica si existe un archivo en esa ruta.'
        }
    }
} as const;
