import { PrimitiveDataType, VoidDataType } from "../../model/DataType";

const ruta = { name: 'ruta', type: PrimitiveDataType.Texto } as const;
const contenido = { name: 'contenido', type: PrimitiveDataType.Texto } as const;

export const archivoClass = {
    methods: {
        leer: {
            transpile: 'chordLeerArchivo',
            returns: PrimitiveDataType.Texto,
            static: true,
            async: true,
            params: [ ruta ],
            doc: 'Lee el archivo y devuelve su contenido como texto (UTF-8).'
        },
        escribir: {
            transpile: 'chordEscribirArchivo',
            returns: VoidDataType.Void,
            static: true,
            async: true,
            params: [ ruta, contenido ],
            doc: 'Escribe el texto en el archivo, y lo reemplaza si ya existía. Crea las carpetas que falten.'
        },
        agregar: {
            transpile: 'chordAgregarArchivo',
            returns: VoidDataType.Void,
            static: true,
            async: true,
            params: [ ruta, contenido ],
            doc: 'Añade el texto al final del archivo, y lo crea si no existe.'
        },
        existe: {
            transpile: 'chordExisteArchivo',
            returns: PrimitiveDataType.Booleano,
            static: true,
            async: true,
            params: [ ruta ],
            doc: 'Indica si existe un archivo en esa ruta.'
        }
    }
} as const;
