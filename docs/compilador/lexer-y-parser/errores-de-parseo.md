# Errores de parseo

Todo error de sintaxis pasa por `Parser.fail(mensaje, lugar)`, que lanza un `ChordError` con `phase: ErrorLevel.Parser`. `TokenStream.consume` construye su mensaje con una sugerencia y avisa cuando el fichero termina antes. `requireTopLevel(construct)` impide declarar comandos o eventos dentro de funciones, clases o bloques.

Ejemplos reales: `Falta '}' para cerrar el bloque`, `La propiedad 'x' está repetida en el bloque`, `Separa el código de las propiedades con una línea en blanco`.
