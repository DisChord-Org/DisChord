import { ClassDataType, PrimitiveDataType } from "../../model/DataType";
import { ClassesEnum } from "./ClassesEnum";
import { CoreLibMembers } from "../CoreLibMembers";

/**
 * The error a `capturar` receives, and the one `nuevo Error("...")` creates. JavaScript can throw any
 * value, not only an error (`throw "x"`, a library that rejects with a text): a `capturar` still types
 * its name as an `Error`, which is what is thrown almost always and what makes `error.mensaje` usable,
 * so for a value thrown that is not one its members are `indefinido` when the program runs. Its members
 * are found only on a value typed as an `Error` (`CoreLibClass.typedOnly`).
 */
export const errorClass = {
    receiver: ClassDataType.of(ClassesEnum.Error),
    native: 'Error',
    constructs: 'Error',
    typedOnly: true,
    methods: {},
    properties: {
        mensaje: CoreLibMembers.property('message', PrimitiveDataType.Texto, 'Qué salió mal, en una frase.'),
        nombre: CoreLibMembers.property('name', PrimitiveDataType.Texto, 'Tipo del error (Error, TypeError, RangeError...).'),
        pila: CoreLibMembers.property('stack', PrimitiveDataType.Texto, 'El mensaje y las llamadas en curso cuando se creó el error, una por línea.')
    }
} as const;
