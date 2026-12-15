# Parser

Núcleo en `src/chord/Parser/`:

- `Parser.ts`: orquestador. Guarda el `stream` de tokens, la lista `SubParsers`, las declaraciones y los decoradores. `parse()` llama a `parseStatement()` hasta el EOF.
- `ParserContext.ts` y `DelegateRegistry` (`src/chord/DelegateRegistry.ts`): el registro de inyección. `get(Clase)` crea una sola instancia por clase, de forma perezosa.
- `SubParser.ts`: base abstracta de todos los subparsers (`consume`, `peek`, `match`, `declare`, `within`, `parseDelimited`, `createNode`, `fail`). Cada subclase declara `triggerToken`, `keywords` y, si procede, `opensBlock`.
- `utils/TokenStream.ts`: flujo de tokens y cursor. `peek` devuelve centinelas SOF/EOF fuera de rango, `match` consume si coincide y `consume` lanza error si no.
- `utils/ParserErrorSuggestions.ts`: mensajes de ayuda por tipo esperado.
- `utils/DecoratorProcessor.ts`: guarda los decoradores leídos hasta que un nodo los consume.
