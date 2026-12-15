# Ficheros principales

- `Generator.ts`: orquestador. Registra los visitors y recorre los nodos.
- `SubGenerator.ts`: clase base de cada visitor y sus utilidades.
- `GeneratorContext.ts`: contenedor (hereda de `DelegateRegistry`) donde viven los visitors ya instanciados.
- `BDOResolver.ts`: resuelve los BDO para `BDOVisitor`.
- `visitors/`: un visitor por tipo de nodo, en subcarpetas.
