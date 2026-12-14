import { PrimitiveDataType, VoidDataType } from "../../model/DataType";
import { CoreLibMembers } from "../CoreLibMembers";

export const archivoClass = {
    methods: {
        leer: CoreLibMembers.staticMethod('chordLeerArchivo', PrimitiveDataType.Texto, [ CoreLibMembers.text('ruta') ], 'Lee el archivo y devuelve su contenido como texto (UTF-8).', { async: true }),
        escribir: CoreLibMembers.staticMethod(
            'chordEscribirArchivo',
            VoidDataType.Void,
            [ CoreLibMembers.text('ruta'), CoreLibMembers.text('contenido') ],
            'Escribe el texto en el archivo, y lo reemplaza si ya existía. Crea las carpetas que falten.',
            { async: true }
        ),
        agregar: CoreLibMembers.staticMethod('chordAgregarArchivo', VoidDataType.Void, [ CoreLibMembers.text('ruta'), CoreLibMembers.text('contenido') ], 'Añade el texto al final del archivo, y lo crea si no existe.', { async: true }),
        existe: CoreLibMembers.staticMethod('chordExisteArchivo', PrimitiveDataType.Booleano, [ CoreLibMembers.text('ruta') ], 'Indica si existe un archivo en esa ruta.', { async: true })
    }
} as const;
