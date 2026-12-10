import { ArrayDataType, PrimitiveDataType, AnyDataType, VoidDataType } from "../../model/DataType";
import { CoreLibMembers } from "../CoreLibMembers";

export const listaClass = {
    receiver: ArrayDataType.AnyList,
    native: 'Array',
    methods: {
        agregar: CoreLibMembers.method('push', PrimitiveDataType.Numero, [ CoreLibMembers.any('elementos', { rest: true, receiverElement: true }) ], 'Agrega elementos al final y devuelve la nueva longitud.'),
        quitarUltimo: CoreLibMembers.method('pop', AnyDataType.Any, [], 'Quita el último elemento y lo devuelve.'),
        quitarPrimero: CoreLibMembers.method('shift', AnyDataType.Any, [], 'Quita el primer elemento y lo devuelve.'),
        agregarInicio: CoreLibMembers.method('unshift', PrimitiveDataType.Numero, [ CoreLibMembers.any('elementos', { rest: true, receiverElement: true }) ], 'Agrega elementos al inicio y devuelve la nueva longitud.'),
        unir: CoreLibMembers.method('join', PrimitiveDataType.Texto, [ CoreLibMembers.text('separador', { optional: true }) ], 'Une los elementos en un texto con el separador dado.'),
        mapear: CoreLibMembers.method('map', ArrayDataType.AnyList, [ CoreLibMembers.any('accion') ], 'Crea una lista con el resultado de la función sobre cada elemento.'),
        llenar: CoreLibMembers.method('fill', ArrayDataType.AnyList, [
            CoreLibMembers.any('valor', { receiverElement: true }),
            CoreLibMembers.number('inicio', { optional: true }),
            CoreLibMembers.number('fin', { optional: true })
        ], 'Rellena la lista con un valor entre dos posiciones.', { returnsSameList: true }),
        todos: CoreLibMembers.method('every', PrimitiveDataType.Booleano, [ CoreLibMembers.any('condicion') ], 'Indica si todos los elementos cumplen la condición.'),
        algunos: CoreLibMembers.method('some', PrimitiveDataType.Booleano, [ CoreLibMembers.any('condicion') ], 'Indica si algún elemento cumple la condición.'),
        filtrar: CoreLibMembers.method('filter', ArrayDataType.AnyList, [ CoreLibMembers.any('condicion') ], 'Devuelve los elementos que cumplen la condición.', { returnsSameList: true }),
        encontrar: CoreLibMembers.method('find', AnyDataType.Any, [ CoreLibMembers.any('condicion') ], 'Devuelve el primer elemento que cumple la condición.'),
        tiene: CoreLibMembers.method('includes', PrimitiveDataType.Booleano, [ CoreLibMembers.any('valor') ], 'Indica si la lista contiene el valor.'),
        cortar: CoreLibMembers.method('slice', ArrayDataType.AnyList, [
            CoreLibMembers.number('inicio', { optional: true }),
            CoreLibMembers.number('fin', { optional: true })
        ], 'Devuelve una copia de la parte de la lista entre dos posiciones.', { returnsSameList: true }),
        invertir: CoreLibMembers.method('reverse', ArrayDataType.AnyList, [], 'Invierte el orden de la lista en su lugar.', { returnsSameList: true }),
        ordenar: CoreLibMembers.method('sort', ArrayDataType.AnyList, [ CoreLibMembers.any('comparador', { optional: true }) ], 'Ordena la lista en su lugar.', { returnsSameList: true }),
        reducir: CoreLibMembers.method('reduce', AnyDataType.Any, [
            CoreLibMembers.any('accion'),
            CoreLibMembers.any('inicial', { optional: true })
        ], 'Reduce la lista a un valor aplicando la función de izquierda a derecha.'),
        aplanar: CoreLibMembers.method('flat', ArrayDataType.AnyList, [ CoreLibMembers.number('profundidad', { optional: true }) ], 'Aplana las listas anidadas hasta la profundidad dada.'),
        paraCada: CoreLibMembers.method('forEach', VoidDataType.Void, [ CoreLibMembers.any('accion') ], 'Ejecuta la función con cada elemento.'),
        indiceDe: CoreLibMembers.method('indexOf', PrimitiveDataType.Numero, [
            CoreLibMembers.any('valor'),
            CoreLibMembers.number('inicio', { optional: true })
        ], 'Posición de la primera aparición del valor, o -1.'),
        ultimoIndiceDe: CoreLibMembers.method('lastIndexOf', PrimitiveDataType.Numero, [
            CoreLibMembers.any('valor'),
            CoreLibMembers.number('inicio', { optional: true })
        ], 'Posición de la última aparición del valor, o -1.'),
        concatenar: CoreLibMembers.method('concat', ArrayDataType.AnyList, [ CoreLibMembers.any('listas', { rest: true }) ], 'Une la lista con otras listas o valores en una nueva.'),
        buscarIndice: CoreLibMembers.method('findIndex', PrimitiveDataType.Numero, [ CoreLibMembers.any('condicion') ], 'Posición del primer elemento que cumple la condición, o -1.'),
        encontrarUltimo: CoreLibMembers.method('findLast', AnyDataType.Any, [ CoreLibMembers.any('condicion') ], 'Devuelve el último elemento que cumple la condición.'),
        buscarUltimoIndice: CoreLibMembers.method('findLastIndex', PrimitiveDataType.Numero, [ CoreLibMembers.any('condicion') ], 'Posición del último elemento que cumple la condición, o -1.'),
        aplanarMapear: CoreLibMembers.method('flatMap', ArrayDataType.AnyList, [ CoreLibMembers.any('accion') ], 'Aplica la función a cada elemento y aplana el resultado un nivel.'),
        en: CoreLibMembers.method('at', AnyDataType.Any, [ CoreLibMembers.number('posicion') ], 'Elemento en la posición dada; admite posiciones negativas.'),
        insertar: CoreLibMembers.method('splice', ArrayDataType.AnyList, [
            CoreLibMembers.number('inicio'),
            CoreLibMembers.number('cantidad', { optional: true }),
            CoreLibMembers.any('elementos', { rest: true, receiverElement: true })
        ], 'Inserta elementos desde una posición, como splice: quita la cantidad indicada antes de insertar.', { returnsSameList: true }),
        eliminar: CoreLibMembers.method('splice', ArrayDataType.AnyList, [
            CoreLibMembers.number('inicio'),
            CoreLibMembers.number('cantidad', { optional: true })
        ], 'Elimina elementos desde una posición y devuelve los eliminados.', { returnsSameList: true }),
        claves: CoreLibMembers.method('keys', AnyDataType.Any, [], 'Iterador con las posiciones de la lista.'),
        valores: CoreLibMembers.method('values', AnyDataType.Any, [], 'Iterador con los elementos de la lista.'),
        entradas: CoreLibMembers.method('entries', AnyDataType.Any, [], 'Iterador de pares posición y elemento.'),
        reducirDerecha: CoreLibMembers.method('reduceRight', AnyDataType.Any, [ CoreLibMembers.any('accion'), CoreLibMembers.any('inicial', { optional: true }) ], 'Como reducir, pero de derecha a izquierda.'),
        copiarDentro: CoreLibMembers.method('copyWithin', ArrayDataType.AnyList, [
            CoreLibMembers.number('destino'),
            CoreLibMembers.number('inicio'),
            CoreLibMembers.number('fin', { optional: true })
        ], 'Copia una parte de la lista a otra posición dentro de ella.', { returnsSameList: true }),
        ordenarCopia: CoreLibMembers.method('toSorted', ArrayDataType.AnyList, [ CoreLibMembers.any('comparador', { optional: true }) ], 'Devuelve una copia ordenada sin modificar la original.', { returnsSameList: true }),
        invertirCopia: CoreLibMembers.method('toReversed', ArrayDataType.AnyList, [], 'Devuelve una copia invertida sin modificar la original.', { returnsSameList: true }),
    },
    properties: {
        longitud: CoreLibMembers.property('length', PrimitiveDataType.Numero, 'Cantidad de elementos de la lista.')
    }
} as const;
