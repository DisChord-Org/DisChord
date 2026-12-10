import { ArrayDataType, PrimitiveDataType, VoidDataType } from "../../model/DataType";
import { CoreLibMembers } from "../CoreLibMembers";

export const directorioClass = {
    methods: {
        listar: CoreLibMembers.staticMethod('chordListarDirectorio', ArrayDataType.of(PrimitiveDataType.Texto), [ CoreLibMembers.text('ruta') ], 'Devuelve los nombres de lo que hay dentro del directorio.', { async: true }),
        crear: CoreLibMembers.staticMethod('chordCrearDirectorio', VoidDataType.Void, [ CoreLibMembers.text('ruta') ], 'Crea el directorio y las carpetas que falten hasta él; no hace nada si ya existe.', { async: true }),
        existe: CoreLibMembers.staticMethod('chordExisteDirectorio', PrimitiveDataType.Booleano, [ CoreLibMembers.text('ruta') ], 'Indica si existe un directorio en esa ruta.', { async: true })
    }
} as const;
