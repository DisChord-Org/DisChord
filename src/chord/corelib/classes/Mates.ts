import { PrimitiveDataType } from "../../model/DataType";
import { CoreLibMembers } from "../CoreLibMembers";

export const matesClass = {
    methods: {
        absoluto: CoreLibMembers.staticMethod('Math.abs', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Valor sin signo.'),
        redondearArriba: CoreLibMembers.staticMethod('Math.ceil', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Entero más cercano hacia arriba.'),
        redondearAbajo: CoreLibMembers.staticMethod('Math.floor', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Entero más cercano hacia abajo.'),
        redondear: CoreLibMembers.staticMethod('Math.round', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Entero más cercano.'),
        truncar: CoreLibMembers.staticMethod('Math.trunc', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Parte entera, sin decimales.'),
        potencia: CoreLibMembers.staticMethod('Math.pow', PrimitiveDataType.Numero, [ CoreLibMembers.number('base'), CoreLibMembers.number('exponente') ], 'Base elevada al exponente.'),
        raizCuadrada: CoreLibMembers.staticMethod('Math.sqrt', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Raíz cuadrada.'),
        raizCubica: CoreLibMembers.staticMethod('Math.cbrt', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Raíz cúbica.'),
        hipotenusa: CoreLibMembers.staticMethod('Math.hypot', PrimitiveDataType.Numero, [ CoreLibMembers.number('valores', { rest: true }) ], 'Raíz cuadrada de la suma de los cuadrados de los valores.'),
        exponente: CoreLibMembers.staticMethod('Math.exp', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'e elevado al valor.'),
        log: CoreLibMembers.staticMethod('Math.log', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Logaritmo natural.'),
        log10: CoreLibMembers.staticMethod('Math.log10', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Logaritmo en base 10.'),
        log2: CoreLibMembers.staticMethod('Math.log2', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Logaritmo en base 2.'),
        seno: CoreLibMembers.staticMethod('Math.sin', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Seno, con el ángulo en radianes.'),
        coseno: CoreLibMembers.staticMethod('Math.cos', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Coseno, con el ángulo en radianes.'),
        tangente: CoreLibMembers.staticMethod('Math.tan', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Tangente, con el ángulo en radianes.'),
        arcoseno: CoreLibMembers.staticMethod('Math.asin', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Arcoseno, en radianes.'),
        arcocoseno: CoreLibMembers.staticMethod('Math.acos', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Arcocoseno, en radianes.'),
        arcotangente: CoreLibMembers.staticMethod('Math.atan', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Arcotangente, en radianes.'),
        arcotangente2: CoreLibMembers.staticMethod('Math.atan2', PrimitiveDataType.Numero, [ CoreLibMembers.number('ordenada'), CoreLibMembers.number('abscisa') ], 'Ángulo, en radianes, del punto (x, y).'),
        senoHiperbolico: CoreLibMembers.staticMethod('Math.sinh', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Seno hiperbólico.'),
        cosenoHiperbolico: CoreLibMembers.staticMethod('Math.cosh', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Coseno hiperbólico.'),
        tangenteHiperbolica: CoreLibMembers.staticMethod('Math.tanh', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Tangente hiperbólica.'),
        maximo: CoreLibMembers.staticMethod('Math.max', PrimitiveDataType.Numero, [ CoreLibMembers.number('valores', { rest: true }) ], 'El mayor de los valores.'),
        minimo: CoreLibMembers.staticMethod('Math.min', PrimitiveDataType.Numero, [ CoreLibMembers.number('valores', { rest: true }) ], 'El menor de los valores.'),
        aleatorio: CoreLibMembers.staticMethod('Math.random', PrimitiveDataType.Numero, [], 'Número aleatorio entre 0 (incluido) y 1 (excluido).'),
        signo: CoreLibMembers.staticMethod('Math.sign', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Signo del valor'),
        arcosenoHiperbolico: CoreLibMembers.staticMethod('Math.asinh', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Arcoseno hiperbólico.'),
        arcocosenoHiperbolico: CoreLibMembers.staticMethod('Math.acosh', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Arcocoseno hiperbólico.'),
        arcotangenteHiperbolica: CoreLibMembers.staticMethod('Math.atanh', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Arcotangente hiperbólica.'),
        redondearFlotante: CoreLibMembers.staticMethod('Math.fround', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Valor como número de 32 bits.'),
        exponenteMenosUno: CoreLibMembers.staticMethod('Math.expm1', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'e elevado al valor, menos 1.'),
        logMasUno: CoreLibMembers.staticMethod('Math.log1p', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Logaritmo natural de 1 más el valor.'),
        ceroInicial: CoreLibMembers.staticMethod('Math.clz32', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor') ], 'Cantidad de ceros a la izquierda en 32 bits.'),
        limitar: CoreLibMembers.staticMethod('chordLimitar', PrimitiveDataType.Numero, [ CoreLibMembers.number('valor'), CoreLibMembers.number('minimo'), CoreLibMembers.number('maximo') ], 'Mantiene el valor dentro del rango dado.')
    },
    properties: {
        PI: CoreLibMembers.staticProperty('Math.PI', PrimitiveDataType.Numero, 'La constante π.'),
        E: CoreLibMembers.staticProperty('Math.E', PrimitiveDataType.Numero, 'La constante e.'),
        LOGNEP2: CoreLibMembers.staticProperty('Math.LN2', PrimitiveDataType.Numero, 'Logaritmo natural de 2.'),
        LOGNEP10: CoreLibMembers.staticProperty('Math.LN10', PrimitiveDataType.Numero, 'Logaritmo natural de 10.'),
        LOG2E: CoreLibMembers.staticProperty('Math.LOG2E', PrimitiveDataType.Numero, 'Logaritmo en base 2 de e.'),
        LOG10E: CoreLibMembers.staticProperty('Math.LOG10E', PrimitiveDataType.Numero, 'Logaritmo en base 10 de e.'),
        RAIZCUADRADA1_2: CoreLibMembers.staticProperty('Math.SQRT1_2', PrimitiveDataType.Numero, 'Raíz cuadrada de 1/2.'),
        RAIZCUADRADA2: CoreLibMembers.staticProperty('Math.SQRT2', PrimitiveDataType.Numero, 'Raíz cuadrada de 2.')
    }
} as const;
