# Lexer

Archivos en `src/chord/Lexer/`:

- `Lexer.ts`: bucle de `tokenize()`. Decide qué token empieza en cada carácter: espacios, `/` (comentario u operador), `"` (texto), dígito, `@` (decorador), letra (palabra) o símbolo.
- `SourceCursor.ts`: cursor de caracteres (`peek`, `advance`, `readWhile`, `line`, `column`).
- `NumberReader.ts`: números decimales, binarios, octales y hexadecimales; sufijo `n` para `BIGINT`.
- `WordClassifier.ts`: decide si una palabra es keyword, identificador, booleano, `indefinido` o texto con nombre.
- `InterpolatedText.ts`: reescribe `"hola {n}!"` en los tokens de una concatenación y coloca los de cada expresión en su posición real, para que los errores apunten al sitio correcto.

Reglas que conviene saber:

- Las palabras empiezan por cualquier letra Unicode y se normalizan a NFC, así que `ñ` escrita de las dos formas es el mismo identificador.
- Comentarios `//` y `/* ... */`. Un `/` que no es comentario es el operador `entre`.
- Un texto no se interpola si va justo después de `desde` o de `js(`.
- `;` es un error léxico: las sentencias se separan con saltos de línea.
- Cada token guarda `location` (inicio) y `end`. Puede llevar `blankLineBefore = true` si había una línea en blanco antes; el parser de BDO lo usa.
- Una palabra tras `.` es siempre un identificador (`lista.en(0)`).
- `espacio` e `intro` se convierten en literales de texto (`" "` y `"\n"`).
