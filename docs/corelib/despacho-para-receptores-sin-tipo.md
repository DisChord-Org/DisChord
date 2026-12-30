# Despacho para receptores sin tipo

Hay dos casos que no se resuelven al compilar:

- **Unión** (`texto|Mapa`), en `CoreLibDispatch.resolveUnionDispatch`: si todas las clases traducen el nombre igual, se llama directo (`Mapa|Conjunto` con `tiene` da `has`); si no, se usa el helper `chord<Nombre>`.
- **Receptor abierto** (sin tipo, `cualquiera`, `bdo`...), en `resolveUnknownDispatch`. `OpenReceiver` define qué es abierto.

`ResolveDispatchedCallsRule` guarda la elección en `marks.dispatches` y el generador solo la emite. Un helper nuevo es escribir `export function chordNombre` en `runtimeHelpers.ts`.

Helpers de `runtime/runtimeHelpers.ts`:

- `chordLlamar(receptor, nombre, nativo, ...args)`: el método propio `nombre` si es función; si no, el nativo; si ninguno lo es, `TypeError`. Cubre cualquier nombre traducido sin helper propio.
- `chordTiene`, `chordLimpiar`, `chordAgregar`: el método propio primero; después `Map`/`Set`; después `includes`, `trim` o `push`.
- `chordLongitud` y `chordTamano`: leen `longitud` o `tamano` propios; si no, `length` o `size`.
- `chordRoles`: devuelve los roles propios de un miembro (`_roles`, sin `@everyone`) cuando el valor tiene el gestor `roles` de Seyfert; si no, deja el campo `roles` propio.
- `chordEmbeds`: lee `embeds` de un mensaje o de cualquier objeto que tenga ese campo.
- `chordUrl`: lee `url` de un embed o de cualquier objeto que tenga ese campo.
- `chordIterable`: lo que recorre un `para` sin `rango`.

```js
c.tiene(x)        // c: texto|Mapa  → chordTiene(c, x)
c.obtener(k)      // c sin tipo     → chordLlamar(c, 'obtener', 'get', k)
```
