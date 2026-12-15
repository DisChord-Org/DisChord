# Generator

`src/chord/Generator` convierte el AST ya analizado en JavaScript. No decide nada semántico: el Analyzer ya resolvió nombres, scopes, `await` y despachos, y los dejó en `symbolTable.marks`. El Generator solo traduce.

- [Ficheros principales](ficheros-principales.md): los ficheros base del Generator y su función.
- [Orquestación](orquestacion.md): cómo se eligen los visitors y se recorren los nodos.
- [Visitors por construcción](visitors-por-construccion.md): tabla de visitors agrupados por carpeta.
- [SubGenerator y withinScope](subgenerator-y-within-scope.md): la clase base de los visitors y el reabrir de scopes.
- [Módulos compartidos](modulos-compartidos.md): código de runtime que se escribe una sola vez en `dist/`.
- [Cómo se decide el import](como-se-decide-el-import.md): qué helpers y módulos se importan y por qué.
- [Salida de un fichero](salida-de-un-fichero.md): el recorrido completo de compilación de un fichero.
- [Ejemplo](ejemplo.md): un fuente `.chord` con su JavaScript generado.
