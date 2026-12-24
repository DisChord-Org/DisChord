# Documentación de DisChord

Cómo está hecho el compilador, de la visión general a los detalles. Cada carpeta es una parte y tiene su propio índice; lee primero la visión general.

## Uso

- [Referencia](referencia.md) (en inglés): línea de comandos, comprobaciones, lenguaje y barreras de seguridad

## Arquitectura

- [Visión general](arquitectura/vision-general.md)

## Compilador

- [Analyzer](compilador/analyzer/README.md)
- [Generator](compilador/generator/README.md)
- [Lexer y Parser](compilador/lexer-y-parser/README.md)

## Corelib

- [Índice de corelib](corelib/README.md)
- [Cómo se declaran los miembros](corelib/como-se-declaran-los-miembros.md)
- [Cómo se traduce un nombre](corelib/como-se-traduce-un-nombre.md)
- [Despacho para receptores sin tipo](corelib/despacho-para-receptores-sin-tipo.md)
- [Dónde mirar primero](corelib/donde-mirar-primero.md)
- [El miembro propio gana](corelib/el-miembro-propio-gana.md)
- [Las clases](corelib/las-clases.md)
- [Piezas](corelib/piezas.md)

## DisChord

- [Índice de dischord](dischord/README.md)
- [Barreras de canales y moderación](dischord/barreras-de-canales-y-moderacion.md)
- [Caídas de servidor (`GuildOutageRuntime`)](dischord/caidas-de-servidor.md)
- [Carpetas](dischord/carpetas.md)
- [Cómo extiende a chord](dischord/como-extiende-a-chord.md)
- [Esquemas de bloques](dischord/esquemas-de-bloques.md)
- [Eventos](dischord/eventos.md)
- [Intenciones](dischord/intenciones.md)

## Herramientas

- [Índice de herramientas](herramientas/README.md)
- [Códigos de salida](herramientas/codigos-de-salida.md)
- [Diagnósticos](herramientas/diagnosticos.md)
- [Ejecutable y comandos](herramientas/ejecutable-y-comandos.md)
- [Longitud de los ficheros](herramientas/longitud-de-los-ficheros.md)
- [Publicación](herramientas/publicacion.md)
- [Suite de tests (`tester/`)](herramientas/suite-de-tests.md)
