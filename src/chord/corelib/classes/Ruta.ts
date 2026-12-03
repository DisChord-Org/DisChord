import { PrimitiveDataType } from "../../model/DataType";

export const rutaClass = {
    methods: {
        unir: {
            transpile: 'chordUnirRuta',
            returns: PrimitiveDataType.Texto,
            static: true,
            params: [
                {
                    name: 'partes',
                    type: PrimitiveDataType.Texto,
                    rest: true
                }
            ],
            doc: 'Une las partes con el separador del sistema y normaliza el resultado.'
        },
        nombre: {
            transpile: 'chordNombreRuta',
            returns: PrimitiveDataType.Texto,
            static: true,
            params: [
                {
                    name: 'ruta',
                    type: PrimitiveDataType.Texto
                }
            ],
            doc: 'Último elemento de la ruta, con su extensión.'
        },
        nombreBase: {
            transpile: 'chordNombreBaseRuta',
            returns: PrimitiveDataType.Texto,
            static: true,
            params: [
                {
                    name: 'ruta',
                    type: PrimitiveDataType.Texto
                }
            ],
            doc: 'Último elemento de la ruta, sin su extensión.'
        },
        extension: {
            transpile: 'chordExtensionRuta',
            returns: PrimitiveDataType.Texto,
            static: true,
            params: [
                {
                    name: 'ruta',
                    type: PrimitiveDataType.Texto
                }
            ],
            doc: "Extensión del último elemento con el punto (\".txt\"), o un texto vacío si no tiene."
        },
        directorio: {
            transpile: 'chordDirectorioRuta',
            returns: PrimitiveDataType.Texto,
            static: true,
            params: [
                {
                    name: 'ruta',
                    type: PrimitiveDataType.Texto
                }
            ],
            doc: 'La ruta sin su último elemento.'
        },
        normalizar: {
            transpile: 'chordNormalizarRuta',
            returns: PrimitiveDataType.Texto,
            static: true,
            params: [
                {
                    name: 'ruta',
                    type: PrimitiveDataType.Texto
                }
            ],
            doc: 'Resuelve los "." y los ".." y quita los separadores repetidos.'
        },
        absoluta: {
            transpile: 'chordAbsolutaRuta',
            returns: PrimitiveDataType.Texto,
            static: true,
            params: [
                {
                    name: 'ruta',
                    type: PrimitiveDataType.Texto
                }
            ],
            doc: 'Convierte la ruta en absoluta a partir del directorio actual (la raíz del proyecto al ejecutarlo con chord).'
        },
        esAbsoluta: {
            transpile: 'chordEsAbsolutaRuta',
            returns: PrimitiveDataType.Booleano,
            static: true,
            params: [
                {
                    name: 'ruta',
                    type: PrimitiveDataType.Texto
                }
            ],
            doc: 'Indica si la ruta es absoluta.'
        }
    }
} as const;
