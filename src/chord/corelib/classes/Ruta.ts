import { PrimitiveDataType } from "../../model/DataType";
import { CoreLibMembers } from "../CoreLibMembers";

export const rutaClass = {
    methods: {
        unir: CoreLibMembers.staticMethod('chordUnirRuta', PrimitiveDataType.Texto, [ CoreLibMembers.text('partes', { rest: true }) ], 'Une las partes con el separador del sistema y normaliza el resultado.'),
        nombre: CoreLibMembers.staticMethod('chordNombreRuta', PrimitiveDataType.Texto, [ CoreLibMembers.text('ruta') ], 'Último elemento de la ruta, con su extensión.'),
        nombreBase: CoreLibMembers.staticMethod('chordNombreBaseRuta', PrimitiveDataType.Texto, [ CoreLibMembers.text('ruta') ], 'Último elemento de la ruta, sin su extensión.'),
        extension: CoreLibMembers.staticMethod('chordExtensionRuta', PrimitiveDataType.Texto, [ CoreLibMembers.text('ruta') ], "Extensión del último elemento con el punto (\".txt\"), o un texto vacío si no tiene."),
        directorio: CoreLibMembers.staticMethod('chordDirectorioRuta', PrimitiveDataType.Texto, [ CoreLibMembers.text('ruta') ], 'La ruta sin su último elemento.'),
        normalizar: CoreLibMembers.staticMethod('chordNormalizarRuta', PrimitiveDataType.Texto, [ CoreLibMembers.text('ruta') ], 'Resuelve los "." y los ".." y quita los separadores repetidos.'),
        absoluta: CoreLibMembers.staticMethod('chordAbsolutaRuta', PrimitiveDataType.Texto, [ CoreLibMembers.text('ruta') ], 'Convierte la ruta en absoluta a partir del directorio actual (la raíz del proyecto al ejecutarlo con chord).'),
        esAbsoluta: CoreLibMembers.staticMethod('chordEsAbsolutaRuta', PrimitiveDataType.Booleano, [ CoreLibMembers.text('ruta') ], 'Indica si la ruta es absoluta.')
    }
} as const;
