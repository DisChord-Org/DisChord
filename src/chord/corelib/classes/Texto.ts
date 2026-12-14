import { PrimitiveDataType, ArrayDataType, AnyDataType, UnionDataType } from "../../model/DataType";
import { PrimitiveType } from "../../model/types";
import { CoreLibMembers } from "../CoreLibMembers";

export const textoClass = {
    receiver: PrimitiveDataType.Texto,
    native: 'String',
    methods: {
        limpiar: CoreLibMembers.method('trim', PrimitiveDataType.Texto, [], 'Quita los espacios del principio y del final.'),
        partir: CoreLibMembers.method('split', ArrayDataType.of(PrimitiveDataType.Texto), [
            CoreLibMembers.text('separador'),
            CoreLibMembers.number('limite', { optional: true })
        ], 'Divide el texto en una lista por cada aparición del separador.'),
        reemplazar: CoreLibMembers.method('replace', PrimitiveDataType.Texto, [ CoreLibMembers.text('buscado'), CoreLibMembers.text('reemplazo') ], 'Reemplaza la primera aparición de lo buscado.'),
        reemplazarTodo: CoreLibMembers.method('replaceAll', PrimitiveDataType.Texto, [ CoreLibMembers.text('buscado'), CoreLibMembers.text('reemplazo') ], 'Reemplaza todas las apariciones de lo buscado.'),
        terminaCon: CoreLibMembers.method('endsWith', PrimitiveDataType.Booleano, [ CoreLibMembers.text('final') ], 'Indica si el texto termina con el valor dado.'),
        empiezaCon: CoreLibMembers.method('startsWith', PrimitiveDataType.Booleano, [ CoreLibMembers.text('inicio') ], 'Indica si el texto empieza con el valor dado.'),
        repetir: CoreLibMembers.method('repeat', PrimitiveDataType.Texto, [ CoreLibMembers.number('veces') ], 'Repite el texto el número de veces dado.'),
        cortar: CoreLibMembers.method('slice', PrimitiveDataType.Texto, [
            CoreLibMembers.number('inicio'),
            CoreLibMembers.number('fin', { optional: true })
        ], 'Devuelve la parte del texto entre dos posiciones.'),
        minusculas: CoreLibMembers.method('toLowerCase', PrimitiveDataType.Texto, [], 'Convierte el texto a minúsculas.'),
        mayusculas: CoreLibMembers.method('toUpperCase', PrimitiveDataType.Texto, [], 'Convierte el texto a mayúsculas.'),
        minusculasLocal: CoreLibMembers.method('toLocaleLowerCase', PrimitiveDataType.Texto, [ CoreLibMembers.text('idioma', { optional: true }) ], 'Convierte el texto a minúsculas según las reglas del idioma dado.'),
        mayusculasLocal: CoreLibMembers.method('toLocaleUpperCase', PrimitiveDataType.Texto, [ CoreLibMembers.text('idioma', { optional: true }) ], 'Convierte el texto a mayúsculas según las reglas del idioma dado.'),
        tiene: CoreLibMembers.method('includes', PrimitiveDataType.Booleano, [
            CoreLibMembers.text('buscado'),
            CoreLibMembers.number('posicion', { optional: true })
        ], 'Indica si el texto contiene lo buscado.'),
        indiceDe: CoreLibMembers.method('indexOf', PrimitiveDataType.Numero, [
            CoreLibMembers.text('buscado'),
            CoreLibMembers.number('posicion', { optional: true })
        ], 'Posición de la primera aparición de lo buscado, o -1.'),
        ultimoIndiceDe: CoreLibMembers.method('lastIndexOf', PrimitiveDataType.Numero, [
            CoreLibMembers.text('buscado'),
            CoreLibMembers.number('posicion', { optional: true })
        ], 'Posición de la última aparición de lo buscado, o -1.'),
        caracterEn: CoreLibMembers.method('charAt', PrimitiveDataType.Texto, [ CoreLibMembers.number('indice') ], 'Carácter en la posición dada.'),
        rellenarInicio: CoreLibMembers.method('padStart', PrimitiveDataType.Texto, [
            CoreLibMembers.number('longitud'),
            CoreLibMembers.text('relleno', { optional: true })
        ], 'Rellena el principio hasta alcanzar la longitud dada.'),
        rellenarFinal: CoreLibMembers.method('padEnd', PrimitiveDataType.Texto, [
            CoreLibMembers.number('longitud'),
            CoreLibMembers.text('relleno', { optional: true })
        ], 'Rellena el final hasta alcanzar la longitud dada.'),
        concatenar: CoreLibMembers.method('concat', PrimitiveDataType.Texto, [ CoreLibMembers.text('textos', { rest: true }) ], 'Une el texto con los que se le pasan.'),
        recortarInicio: CoreLibMembers.method('trimStart', PrimitiveDataType.Texto, [], 'Quita los espacios del principio.'),
        recortarFinal: CoreLibMembers.method('trimEnd', PrimitiveDataType.Texto, [], 'Quita los espacios del final.'),
        normalizar: CoreLibMembers.method('normalize', PrimitiveDataType.Texto, [ CoreLibMembers.text('forma', { optional: true }) ], 'Normaliza el texto Unicode.'),
        coincidir: CoreLibMembers.method('match', AnyDataType.Any, [ CoreLibMembers.any('patron') ], 'Busca coincidencias con una expresión.'),
        coincidirTodo: CoreLibMembers.method('matchAll', AnyDataType.Any, [ CoreLibMembers.any('patron') ], 'Busca todas las coincidencias con una expresión.'),
        buscar: CoreLibMembers.method('search', PrimitiveDataType.Numero, [ CoreLibMembers.any('patron') ], 'Posición de la primera coincidencia con una expresión, o -1.'),
        codigoEn: CoreLibMembers.method('charCodeAt', PrimitiveDataType.Numero, [ CoreLibMembers.number('indice') ], 'Código Unicode del carácter en la posición dada.'),
        codigoPuntoEn: CoreLibMembers.method(
            'codePointAt',
            UnionDataType.of([PrimitiveType.Numero, PrimitiveType.Indefinido]),
            [ CoreLibMembers.number('indice') ],
            'Punto de código Unicode completo en la posición dada (también los emojis), o indefinido fuera del texto.'
        ),
        subcadena: CoreLibMembers.method('substring', PrimitiveDataType.Texto, [
            CoreLibMembers.number('inicio'),
            CoreLibMembers.number('fin', { optional: true })
        ], 'Devuelve la parte del texto entre dos posiciones.'),
        comparar: CoreLibMembers.method('localeCompare', PrimitiveDataType.Numero, [ CoreLibMembers.text('otro') ], 'Compara con otro texto: negativo, 0 o positivo.'),
        en: CoreLibMembers.method('at', UnionDataType.of([PrimitiveType.Texto, PrimitiveType.Indefinido]), [ CoreLibMembers.number('indice') ], 'Carácter en la posición dada; admite negativos para contar desde el final.'),
    },
    properties: {
        longitud: CoreLibMembers.property('length', PrimitiveDataType.Numero, 'Cantidad de caracteres del texto.')
    }
} as const;
