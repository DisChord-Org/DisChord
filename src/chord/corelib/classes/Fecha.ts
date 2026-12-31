import { ClassDataType, PrimitiveDataType } from "../../model/DataType";
import { ClassesEnum } from "./ClassesEnum";
import { CoreLibMembers } from "../CoreLibMembers";

export const fechaClass = {
    receiver: ClassDataType.of(ClassesEnum.Fecha),
    native: 'Date',
    constructs: 'Date',
    methods: {
        ahora: CoreLibMembers.staticMethod('Date.now', PrimitiveDataType.Numero, [], 'Marca de tiempo actual, en milisegundos.'),
        diaActual: CoreLibMembers.staticMethod('chordDiaActual', PrimitiveDataType.Numero, [], 'Número del día de hoy: los días pasados desde 1970, en UTC.'),
        semanaActual: CoreLibMembers.staticMethod('chordSemanaActual', PrimitiveDataType.Numero, [], 'Número de la semana actual desde 1970, en UTC; cambia los lunes a las 00:00.'),
        parsear: CoreLibMembers.staticMethod('Date.parse', PrimitiveDataType.Numero, [ CoreLibMembers.text('texto') ], 'Convierte un texto de fecha en una marca de tiempo.'),
        año: CoreLibMembers.method('getFullYear', PrimitiveDataType.Numero, [], 'Año de la fecha.'),
        mes: CoreLibMembers.method('getMonth', PrimitiveDataType.Numero, [], 'Mes de la fecha, de 0 a 11.'),
        dia: CoreLibMembers.method('getDate', PrimitiveDataType.Numero, [], 'Día del mes de la fecha.'),
        diaSemana: CoreLibMembers.method('getDay', PrimitiveDataType.Numero, [], 'Día de la semana, de 0 (domingo) a 6.'),
        hora: CoreLibMembers.method('getHours', PrimitiveDataType.Numero, [], 'Hora de la fecha.'),
        minuto: CoreLibMembers.method('getMinutes', PrimitiveDataType.Numero, [], 'Minutos de la fecha.'),
        segundo: CoreLibMembers.method('getSeconds', PrimitiveDataType.Numero, [], 'Segundos de la fecha.'),
        milisegundo: CoreLibMembers.method('getMilliseconds', PrimitiveDataType.Numero, [], 'Milisegundos de la fecha.'),
        marcaDeTiempo: CoreLibMembers.method('getTime', PrimitiveDataType.Numero, [], 'Milisegundos transcurridos desde 1970.'),
        ponerAño: CoreLibMembers.method('setFullYear', PrimitiveDataType.Numero, [
            CoreLibMembers.number('año'),
            CoreLibMembers.number('mes', { optional: true }),
            CoreLibMembers.number('dia', { optional: true })
        ], 'Cambia el año (y, si se dan, el mes y el día) y devuelve la nueva marca de tiempo.'),
        ponerMes: CoreLibMembers.method('setMonth', PrimitiveDataType.Numero, [
            CoreLibMembers.number('mes'),
            CoreLibMembers.number('dia', { optional: true })
        ], 'Cambia el mes, de 0 a 11, y devuelve la nueva marca de tiempo.'),
        ponerDia: CoreLibMembers.method('setDate', PrimitiveDataType.Numero, [ CoreLibMembers.number('dia') ], 'Cambia el día del mes y devuelve la nueva marca de tiempo.'),
        ponerHora: CoreLibMembers.method('setHours', PrimitiveDataType.Numero, [
            CoreLibMembers.number('hora'),
            CoreLibMembers.number('minuto', { optional: true }),
            CoreLibMembers.number('segundo', { optional: true }),
            CoreLibMembers.number('milisegundo', { optional: true })
        ], 'Cambia la hora y devuelve la nueva marca de tiempo.'),
        ponerMinuto: CoreLibMembers.method('setMinutes', PrimitiveDataType.Numero, [
            CoreLibMembers.number('minuto'),
            CoreLibMembers.number('segundo', { optional: true }),
            CoreLibMembers.number('milisegundo', { optional: true })
        ], 'Cambia los minutos y devuelve la nueva marca de tiempo.'),
        ponerSegundo: CoreLibMembers.method('setSeconds', PrimitiveDataType.Numero, [
            CoreLibMembers.number('segundo'),
            CoreLibMembers.number('milisegundo', { optional: true })
        ], 'Cambia los segundos y devuelve la nueva marca de tiempo.'),
        ponerMilisegundo: CoreLibMembers.method('setMilliseconds', PrimitiveDataType.Numero, [ CoreLibMembers.number('milisegundo') ], 'Cambia los milisegundos y devuelve la nueva marca de tiempo.'),
        ponerMarcaDeTiempo: CoreLibMembers.method('setTime', PrimitiveDataType.Numero, [ CoreLibMembers.number('marca') ], 'Pone la fecha en la marca de tiempo dada, en milisegundos desde 1970, y la devuelve.'),
        desfaseHorario: CoreLibMembers.method('getTimezoneOffset', PrimitiveDataType.Numero, [], 'Minutos de diferencia entre la hora UTC y la hora local.'),
        aISO: CoreLibMembers.method('toISOString', PrimitiveDataType.Texto, [], 'La fecha en formato ISO 8601.'),
        aTexto: CoreLibMembers.method('toString', PrimitiveDataType.Texto, [], 'La fecha como texto.'),
        aLocal: CoreLibMembers.method('toLocaleString', PrimitiveDataType.Texto, [
            CoreLibMembers.text('idioma', { optional: true }),
            CoreLibMembers.any('opciones', { optional: true })
        ], 'La fecha como texto según el idioma y las opciones dadas.'),
        aFechaLocal: CoreLibMembers.method('toLocaleDateString', PrimitiveDataType.Texto, [
            CoreLibMembers.text('idioma', { optional: true }),
            CoreLibMembers.any('opciones', { optional: true })
        ], 'La fecha sin la hora como texto, según el idioma y las opciones dadas.'),
        aHoraLocal: CoreLibMembers.method('toLocaleTimeString', PrimitiveDataType.Texto, [
            CoreLibMembers.text('idioma', { optional: true }),
            CoreLibMembers.any('opciones', { optional: true })
        ], 'La hora sin la fecha como texto, según el idioma y las opciones dadas.')
    }
} as const;
