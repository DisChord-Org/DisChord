# Cómo se declaran los miembros

Cada miembro se escribe con una función de `CoreLibMembers.ts`. Ejemplo de `classes/Lista.ts`:

```ts
agregar: CoreLibMembers.method('push', PrimitiveDataType.Numero,
    [ CoreLibMembers.any('elementos', { rest: true, receiverElement: true }) ],
    'Agrega elementos al final y devuelve la nueva longitud.'),
```

- `method(transpile, returns, params, doc, options)`: método de instancia. `staticMethod` lo es de la clase (`Mates.absoluto`).
- `property` se lee sin llamar (`texto.longitud` → `.length`); `staticProperty` es la estática (`Numero.MAXIMO`).
- `param`, `text`, `number` y `any` declaran parámetros, con los flags `optional`, `rest` y `receiverElement`.

Opciones (`CoreLibMemberOptions`):

| Opción | Efecto |
| --- | --- |
| `runtime` | Lo provee un módulo de runtime; `transpile` es la expresión que ese módulo usa. `findRewritable` lo salta al traducir, pero `findMember` lo encuentra para conocer su tipo. Lo usa la capa de Discord (`Mensaje.ts`). |
| `async` | La llamada se espera sola, como una función `@asincrono` (`ResolveAwaitedCallsRule`). |
| `returnsSameList` | Con una lista tipada, la llamada devuelve ese mismo tipo (`filtrar`, `cortar`, `invertir`); lo resuelve `CoreLibUtils.resolveCallReturnType`. |
| `checksArguments` | Número y tipo de los argumentos se comprueban contra `params` (`ValidateCallArgumentsRule`). |
