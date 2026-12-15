# Capa dischord

`src/dischord/` es la capa de Discord. No es un compilador aparte: extiende el parser, el analizador, el generador, la inferencia de tipos y la biblioteca de `src/chord/` con sus propias clases, reglas, tablas y módulos de ejecución. `src/chord/` no importa nada de ella.

- [Carpetas](carpetas.md): qué contiene cada carpeta de `src/dischord/`, desde el parser hasta las tablas.
- [Cómo extiende a chord](como-extiende-a-chord.md): cómo se engancha la capa a los sub-parsers, reglas, generador e inferencia de chord.
- [Esquemas de bloques](esquemas-de-bloques.md): los `BDOSchema` que describen la forma de cada bloque de Discord y cómo se validan.
- [Eventos](eventos.md): cómo los nombres en español se asocian a los eventos de Seyfert y qué campos tiene cada entrada.
- [Barreras de canales y moderación](barreras-de-canales-y-moderacion.md): cuotas, permisos y comprobaciones que pasan las acciones sobre canales y miembros, y sus límites.
- [Intenciones](intenciones.md): cómo se traducen las intenciones de Discord y cómo se avisa de las que faltan.
- [Caídas de servidor](caidas-de-servidor.md): cómo `GuildOutageRuntime` evita que `invitado` se dispare al recuperarse un servidor caído.
