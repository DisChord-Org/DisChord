# Las clases

`corelib.data.ts` registra 17 clases:

- Con tipo propio: `Texto` (`String`), `Lista` (`Array`), `Mapa` (`Map`) y `Conjunto` (`Set`).
- Solo estáticas o utilidades: `consola`, `Mates`, `JSON`, `Aleatorio`, `Ruta`, `Archivo`, `Directorio`, `Promesa`, `BDO`.
- Con instancias y estáticos: `Numero`, `Fecha`, `Expresion` y `Error` (este solo con propiedades: `mensaje`, `nombre`, `pila`).

Las marcas de `CoreLibClass` cambian cómo se trata cada una:

| Marca | Efecto |
| --- | --- |
| `receiver` | El tipo de los valores de la clase. |
| `constructs` | El constructor de JavaScript (`Mapa` → `Map`). Sin ella la clase no se puede instanciar. |
| `native` | El JavaScript que representan sus valores. Si está, la clase es cerrada: un miembro que no esté en la tabla es error. |
| `injected` | El nombre lo pone el compilador en el ámbito (`cliente`, `canal`). |
| `typedOnly` | Sus miembros solo se encuentran con un valor de ese tipo, nunca en un receptor sin tipo. |
