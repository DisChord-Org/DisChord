# El miembro propio gana

Un valor puede tener un método propio con el mismo nombre que un miembro del corelib (una clase del programa con `claves`, o un `bdo` con un campo `tiene`). Por eso los helpers miran primero el objeto: `chordLlamar` comprueba `typeof receiver[nombre] === 'function'` antes de usar el nativo, y los otros empiezan por `receiver.tiene`, `receiver.limpiar` o `receiver.agregar`. Si el tipo se conoce y es una clase del corelib, decide el tipo y la regla no se aplica.
