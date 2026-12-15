# Longitud de los ficheros

`tester/tests/Structure/FileLength/FileLengthTest.ts` revisa todo `src/`: desde **300 líneas** imprime `[WARNING]` y desde **400** el test falla, así que hay que dividir el fichero por responsabilidad. La excepción son las clases de `corelib/classes/`, que son tablas de datos.
