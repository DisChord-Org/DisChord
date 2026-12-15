# Corelib de chord

El corelib es la biblioteca estándar del lenguaje: los objetos y funciones que el programa usa sin declararlos (`Texto`, `Lista`, `Mapa`, `Fecha`...). Vive en `src/chord/corelib`. Cada clase describe en español qué nombres tiene y a qué JavaScript se traducen.

## Temas

- [Piezas](piezas.md): Qué piezas forman el corelib y dónde está cada una.
- [Las clases](las-clases.md): Las 17 clases registradas y qué marcas cambian su tratamiento.
- [Cómo se declaran los miembros](como-se-declaran-los-miembros.md): Cómo se escriben los métodos, propiedades y parámetros de cada clase.
- [Cómo se traduce un nombre](como-se-traduce-un-nombre.md): Cómo un nombre en español se convierte en el JavaScript que se emite.
- [Despacho para receptores sin tipo](despacho-para-receptores-sin-tipo.md): Qué ocurre cuando el receptor de una llamada no tiene tipo conocido en compilación.
- [El miembro propio gana](el-miembro-propio-gana.md): Por qué un método propio del valor tiene prioridad sobre el miembro del corelib.
- [Dónde mirar primero](donde-mirar-primero.md): Qué archivos tocar para añadir un método, una clase o un helper de despacho.
