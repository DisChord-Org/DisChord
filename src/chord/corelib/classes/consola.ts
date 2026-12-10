import { VoidDataType } from "../../model/DataType";
import { CoreLibMembers } from "../CoreLibMembers";

export const consolaClass = {
    methods: {
        imprimir: CoreLibMembers.staticMethod('console.log', VoidDataType.Void, [ CoreLibMembers.any('valores', { rest: true }) ], 'Escribe los valores en la consola.'),
        error: CoreLibMembers.staticMethod('console.error', VoidDataType.Void, [ CoreLibMembers.any('valores', { rest: true }) ], 'Escribe los valores en la consola como un error.'),
        advertencia: CoreLibMembers.staticMethod('console.warn', VoidDataType.Void, [ CoreLibMembers.any('valores', { rest: true }) ], 'Escribe los valores en la consola como una advertencia.'),
        limpiar: CoreLibMembers.staticMethod('console.clear', VoidDataType.Void, [], 'Limpia la consola.')
    }
} as const;
