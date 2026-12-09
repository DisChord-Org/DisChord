import { AnyDataType, ClassDataType, PrimitiveDataType } from "../../model/DataType";
import { ClassesEnum } from "./ClassesEnum";

export const fechaClass = {
    receiver: ClassDataType.of(ClassesEnum.Fecha),
    native: 'Date',
    constructs: 'Date',
    methods: {
        ahora: {
            transpile: 'Date.now',
            returns: PrimitiveDataType.Numero,
            static: true,
            params: [],
            doc: 'Marca de tiempo actual, en milisegundos.'
        },
        parsear: {
            transpile: 'Date.parse',
            returns: PrimitiveDataType.Numero,
            static: true,
            params: [
                {
                    name: 'texto',
                    type: PrimitiveDataType.Texto
                }
            ],
            doc: 'Convierte un texto de fecha en una marca de tiempo.'
        },
        año: {
            transpile: 'getFullYear',
            returns: PrimitiveDataType.Numero,
            params: [],
            doc: 'Año de la fecha.'
        },
        mes: {
            transpile: 'getMonth',
            returns: PrimitiveDataType.Numero,
            params: [],
            doc: 'Mes de la fecha, de 0 a 11.'
        },
        dia: {
            transpile: 'getDate',
            returns: PrimitiveDataType.Numero,
            params: [],
            doc: 'Día del mes de la fecha.'
        },
        diaSemana: {
            transpile: 'getDay',
            returns: PrimitiveDataType.Numero,
            params: [],
            doc: 'Día de la semana, de 0 (domingo) a 6.'
        },
        hora: {
            transpile: 'getHours',
            returns: PrimitiveDataType.Numero,
            params: [],
            doc: 'Hora de la fecha.'
        },
        minuto: {
            transpile: 'getMinutes',
            returns: PrimitiveDataType.Numero,
            params: [],
            doc: 'Minutos de la fecha.'
        },
        segundo: {
            transpile: 'getSeconds',
            returns: PrimitiveDataType.Numero,
            params: [],
            doc: 'Segundos de la fecha.'
        },
        milisegundo: {
            transpile: 'getMilliseconds',
            returns: PrimitiveDataType.Numero,
            params: [],
            doc: 'Milisegundos de la fecha.'
        },
        marcaDeTiempo: {
            transpile: 'getTime',
            returns: PrimitiveDataType.Numero,
            params: [],
            doc: 'Milisegundos transcurridos desde 1970.'
        },
        ponerAño: {
            transpile: 'setFullYear',
            returns: PrimitiveDataType.Numero,
            params: [
                {
                    name: 'año',
                    type: PrimitiveDataType.Numero
                },
                {
                    name: 'mes',
                    type: PrimitiveDataType.Numero,
                    optional: true
                },
                {
                    name: 'dia',
                    type: PrimitiveDataType.Numero,
                    optional: true
                }
            ],
            doc: 'Cambia el año (y, si se dan, el mes y el día) y devuelve la nueva marca de tiempo.'
        },
        ponerMes: {
            transpile: 'setMonth',
            returns: PrimitiveDataType.Numero,
            params: [
                {
                    name: 'mes',
                    type: PrimitiveDataType.Numero
                },
                {
                    name: 'dia',
                    type: PrimitiveDataType.Numero,
                    optional: true
                }
            ],
            doc: 'Cambia el mes, de 0 a 11, y devuelve la nueva marca de tiempo.'
        },
        ponerDia: {
            transpile: 'setDate',
            returns: PrimitiveDataType.Numero,
            params: [
                {
                    name: 'dia',
                    type: PrimitiveDataType.Numero
                }
            ],
            doc: 'Cambia el día del mes y devuelve la nueva marca de tiempo.'
        },
        ponerHora: {
            transpile: 'setHours',
            returns: PrimitiveDataType.Numero,
            params: [
                {
                    name: 'hora',
                    type: PrimitiveDataType.Numero
                },
                {
                    name: 'minuto',
                    type: PrimitiveDataType.Numero,
                    optional: true
                },
                {
                    name: 'segundo',
                    type: PrimitiveDataType.Numero,
                    optional: true
                },
                {
                    name: 'milisegundo',
                    type: PrimitiveDataType.Numero,
                    optional: true
                }
            ],
            doc: 'Cambia la hora y devuelve la nueva marca de tiempo.'
        },
        ponerMinuto: {
            transpile: 'setMinutes',
            returns: PrimitiveDataType.Numero,
            params: [
                {
                    name: 'minuto',
                    type: PrimitiveDataType.Numero
                },
                {
                    name: 'segundo',
                    type: PrimitiveDataType.Numero,
                    optional: true
                },
                {
                    name: 'milisegundo',
                    type: PrimitiveDataType.Numero,
                    optional: true
                }
            ],
            doc: 'Cambia los minutos y devuelve la nueva marca de tiempo.'
        },
        ponerSegundo: {
            transpile: 'setSeconds',
            returns: PrimitiveDataType.Numero,
            params: [
                {
                    name: 'segundo',
                    type: PrimitiveDataType.Numero
                },
                {
                    name: 'milisegundo',
                    type: PrimitiveDataType.Numero,
                    optional: true
                }
            ],
            doc: 'Cambia los segundos y devuelve la nueva marca de tiempo.'
        },
        ponerMilisegundo: {
            transpile: 'setMilliseconds',
            returns: PrimitiveDataType.Numero,
            params: [
                {
                    name: 'milisegundo',
                    type: PrimitiveDataType.Numero
                }
            ],
            doc: 'Cambia los milisegundos y devuelve la nueva marca de tiempo.'
        },
        ponerMarcaDeTiempo: {
            transpile: 'setTime',
            returns: PrimitiveDataType.Numero,
            params: [
                {
                    name: 'marca',
                    type: PrimitiveDataType.Numero
                }
            ],
            doc: 'Pone la fecha en la marca de tiempo dada, en milisegundos desde 1970, y la devuelve.'
        },
        desfaseHorario: {
            transpile: 'getTimezoneOffset',
            returns: PrimitiveDataType.Numero,
            params: [],
            doc: 'Minutos de diferencia entre la hora UTC y la hora local.'
        },
        aISO: {
            transpile: 'toISOString',
            returns: PrimitiveDataType.Texto,
            params: [],
            doc: 'La fecha en formato ISO 8601.'
        },
        aTexto: {
            transpile: 'toString',
            returns: PrimitiveDataType.Texto,
            params: [],
            doc: 'La fecha como texto.'
        },
        aLocal: {
            transpile: 'toLocaleString',
            returns: PrimitiveDataType.Texto,
            params: [
                {
                    name: 'idioma',
                    type: PrimitiveDataType.Texto,
                    optional: true
                },
                {
                    name: 'opciones',
                    type: AnyDataType.Any,
                    optional: true
                }
            ],
            doc: 'La fecha como texto según el idioma y las opciones dadas.'
        },
        aFechaLocal: {
            transpile: 'toLocaleDateString',
            returns: PrimitiveDataType.Texto,
            params: [
                {
                    name: 'idioma',
                    type: PrimitiveDataType.Texto,
                    optional: true
                },
                {
                    name: 'opciones',
                    type: AnyDataType.Any,
                    optional: true
                }
            ],
            doc: 'La fecha sin la hora como texto, según el idioma y las opciones dadas.'
        },
        aHoraLocal: {
            transpile: 'toLocaleTimeString',
            returns: PrimitiveDataType.Texto,
            params: [
                {
                    name: 'idioma',
                    type: PrimitiveDataType.Texto,
                    optional: true
                },
                {
                    name: 'opciones',
                    type: AnyDataType.Any,
                    optional: true
                }
            ],
            doc: 'La hora sin la fecha como texto, según el idioma y las opciones dadas.'
        }
    }
} as const;
