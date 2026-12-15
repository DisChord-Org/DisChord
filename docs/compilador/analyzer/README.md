# Analyzer

El análisis semántico de `src/chord/Analyzer/` se ejecuta una vez por fichero, entre el parser y el generador (`FileCompiler`: `new DisChordAnalyzer(context).analyze(ast)`). La regla de oro: **el analizador decide y el generador traduce**. El analizador no escribe JavaScript: valida, infiere tipos y deja las decisiones de emisión en `CompilationMarks`.

- [Estructura de carpetas](estructura-de-carpetas.md): qué contiene cada carpeta y fichero de `Analyzer/`.
- [Qué es una regla](que-es-una-regla.md): la clase base `AnalysisRule` y sus ayudas.
- [Orden de ejecución](orden-de-ejecucion.md): en qué orden se ejecutan las reglas y por qué importa.
- [Reglas más importantes](reglas-mas-importantes.md): tabla de las reglas clave y qué validan o resuelven.
- [Inferidores de tipos](inferidores-de-tipos.md): cómo `TypeInferrer` despacha la inferencia por tipo de nodo.
- [Tabla de símbolos y tipos](tabla-de-simbolos-y-tipos.md): scopes, símbolos y tipos de datos.
- [CompilationMarks](compilation-marks.md): el canal de decisiones del analizador al generador.
- [Errores y avisos](errores-y-avisos.md): cómo se lanzan errores y avisos durante el análisis.
