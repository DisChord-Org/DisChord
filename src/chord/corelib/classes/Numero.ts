import { PrimitiveDataType } from "../../model/DataType";
import { CoreLibMembers } from "../CoreLibMembers";

export const numeroClass = {
    receiver: PrimitiveDataType.Numero,
    native: 'Number',
    methods: {
        esEntero: CoreLibMembers.staticMethod('Number.isInteger', PrimitiveDataType.Booleano, [ CoreLibMembers.any('valor') ], 'Indica si el valor es un número entero.'),
        esNumero: CoreLibMembers.staticMethod('Number.isFinite', PrimitiveDataType.Booleano, [ CoreLibMembers.any('valor') ], 'Indica si el valor es un número finito.'),
        esEnteroSeguro: CoreLibMembers.staticMethod('Number.isSafeInteger', PrimitiveDataType.Booleano, [ CoreLibMembers.any('valor') ], 'Indica si el valor es un entero que se representa sin pérdida.'),
        esNaN: CoreLibMembers.staticMethod('Number.isNaN', PrimitiveDataType.Booleano, [ CoreLibMembers.any('valor') ], 'Indica si el valor es NaN.'),
        aEntero: CoreLibMembers.staticMethod('parseInt', PrimitiveDataType.Numero, [
            CoreLibMembers.text('texto'),
            CoreLibMembers.number('base', { optional: true })
        ], 'Convierte un texto en un número entero.'),
        aDecimal: CoreLibMembers.staticMethod('parseFloat', PrimitiveDataType.Numero, [ CoreLibMembers.text('texto') ], 'Convierte un texto en un número decimal.'),
        formatear: CoreLibMembers.staticMethod('chordFormatearNumero', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Redondea el número a dos decimales.'),
        formatearConPuntos: CoreLibMembers.staticMethod('chordFormatearConPuntos', PrimitiveDataType.Texto, [ CoreLibMembers.any('valor') ], 'Redondea a dos decimales y devuelve el texto con puntos de miles y coma decimal (es-ES); si está vacío o no es un número, devuelve un texto vacío.'),
        aFijo: CoreLibMembers.method('toFixed', PrimitiveDataType.Texto, [ CoreLibMembers.number('decimales', { optional: true }) ], 'Texto con la cantidad de decimales dada.'),
        aPrecision: CoreLibMembers.method('toPrecision', PrimitiveDataType.Texto, [ CoreLibMembers.number('precision', { optional: true }) ], 'Texto con la cantidad de cifras significativas dada.'),
        aExponencial: CoreLibMembers.method('toExponential', PrimitiveDataType.Texto, [ CoreLibMembers.number('decimales', { optional: true }) ], 'Texto en notación exponencial con la cantidad de decimales dada.'),
        aTexto: CoreLibMembers.method('toString', PrimitiveDataType.Texto, [ CoreLibMembers.number('base', { optional: true }) ], 'Texto del número, en la base dada.'),
        aLocal: CoreLibMembers.method('toLocaleString', PrimitiveDataType.Texto, [ CoreLibMembers.text('idioma', { optional: true }) ], 'Texto del número según el idioma.')
    },
    properties: {
        MAXIMO_SEGURO: CoreLibMembers.staticProperty('Number.MAX_SAFE_INTEGER', PrimitiveDataType.Numero, 'Mayor entero que se representa sin pérdida.'),
        MINIMO_SEGURO: CoreLibMembers.staticProperty('Number.MIN_SAFE_INTEGER', PrimitiveDataType.Numero, 'Menor entero que se representa sin pérdida.'),
        MAXIMO: CoreLibMembers.staticProperty('Number.MAX_VALUE', PrimitiveDataType.Numero, 'Mayor número representable.'),
        MINIMO: CoreLibMembers.staticProperty('Number.MIN_VALUE', PrimitiveDataType.Numero, 'Menor número positivo representable.'),
        EPSILON: CoreLibMembers.staticProperty('Number.EPSILON', PrimitiveDataType.Numero, 'Diferencia entre 1 y el siguiente número representable.')
    }
} as const;
