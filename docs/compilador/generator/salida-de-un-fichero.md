# Salida de un fichero

`FileCompiler.compileWithTree`: crea el contexto, lexea y parsea, ejecuta `DisChordAnalyzer.analyze(ast)` (que anota el AST y puede insertar imports), ejecuta `DisChordGenerator.generate()` y devuelve el código y los `extraFiles`.

