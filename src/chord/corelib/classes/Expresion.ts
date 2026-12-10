import { AnyDataType, ClassDataType, PrimitiveDataType } from "../../model/DataType";
import { ClassesEnum } from "./ClassesEnum";
import { CoreLibMembers } from "../CoreLibMembers";

export const expresionClass = {
    receiver: ClassDataType.of(ClassesEnum.Expresion),
    native: 'RegExp',
    constructs: 'RegExp',
    methods: {
        probar: CoreLibMembers.method('test', PrimitiveDataType.Booleano, [ CoreLibMembers.text('texto') ], 'Indica si el texto cumple la expresión.'),
        ejecutar: CoreLibMembers.method('exec', AnyDataType.Any, [ CoreLibMembers.text('texto') ], 'Busca la expresión en el texto y devuelve la coincidencia, o indefinido si no hay.')
    }
} as const;
