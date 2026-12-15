# Cómo extiende a chord

- `DisChordParser` registra sus sub-parsers.
- `DisChordAnalyzer.registerRules()` llama a `super.registerRules()` y después sustituye `ResolveAwaitedCallsRule` por `DisChordResolveAwaitedCallsRule` (que cubre `enviar mensaje`) y `BindDeclarationsRule` por `BindHandlerScopeRule`; inserta `ValidateInjectedNamesRule` y `ValidateEventRule` antes de `BindDeclarationsRule`, para que un evento desconocido se informe antes que los nombres que deja sin declarar; y añade sus reglas al final, con `ValidateGeneratedNamesRule` la última porque lee los imports que las demás insertan.
- `DisChordGenerator.visit()` busca el visitor por `triggerToken` y, si no hay ninguno, delega en chord.
- `DisChordTypeInferrer` añade `SubInferrer`s (hoy solo `MessageInferrer`).

Para añadir algo se sigue el mismo patrón: una clase en su carpeta y su entrada en la lista del padre.
