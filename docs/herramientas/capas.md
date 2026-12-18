# Frontera entre capas

`tester/tests/Structure/Layers/LayersTest.ts` revisa todo `src/chord/`: si un fichero importa algo de `src/dischord/` o de `src/cli/`, el test falla y dice qué fichero y qué import. El lenguaje base tiene que poder usarse sin Discord.

La dependencia solo va en el otro sentido: `src/dischord` conoce `src/chord`, y `src/cli` conoce los dos.

Solo se miran los imports relativos: `from '...'`, `import '...'` e `import('...')`.
