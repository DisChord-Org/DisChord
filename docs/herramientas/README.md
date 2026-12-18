# Herramientas

Esta carpeta documenta la CLI de DisChord, sus códigos de salida, los diagnósticos, la suite de tests, los límites de longitud de los ficheros, la frontera entre capas y el proceso de publicación.

- [Ejecutable y comandos](ejecutable-y-comandos.md): cómo arrancar la CLI, sus subcomandos y flags, y qué hace la compilación.
- [Códigos de salida](codigos-de-salida.md): qué significa cada código que devuelve la herramienta.
- [Diagnósticos](diagnosticos.md): cómo se representan los errores y avisos del compilador, en texto y en JSON.
- [Suite de tests](suite-de-tests.md): cómo funcionan los casos de test, los snapshots y los comandos de test y typecheck.
- [Longitud de los ficheros](longitud-de-los-ficheros.md): los umbrales de líneas que vigila el test de estructura en `src/`.
- [Frontera entre capas](capas.md): el test que impide que `src/chord` importe el dialecto o la CLI.
- [Publicación](publicacion.md): cómo se etiqueta una versión y qué hace el workflow de release.
