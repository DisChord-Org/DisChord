# Visitors por construcción

| Carpeta | Visitors |
| --- | --- |
| `control/` (control de flujo) | `ConditionVisitor`, `LoopVisitor`, `TryVisitor`, `ReturnVisitor`, `ExitVisitor`, `PassVisitor` |
| `core/` | `JSVisitor` (inyecta JavaScript literal), `NewVisitor` |
| `expressions/` | `BinaryExpressionVisitor`, `UnaryVisitor`, `NoUnary`, `ListVisitor`, `LiteralVisitor`, `ExpressionVisitor`, `BDOVisitor` |
| `modularity/` | `ImportVisitor`, `ExportVisitor`, `FunctionVisitor` |
| `oop/` | `ClassVisitor`, `PropertyVisitor`, `SuperVisitor`, `ThisVisitor` |
| `variables/` | `VariableVisitor`, `AssignmentVisitor`, `IdentificatorVisitor`, `AccessVisitor`, `IndexAccessVisitor`, `CallVisitor` |

`CallVisitor` muestra cómo se usan las decisiones del Analyzer: pone `await` si `marks.awaited` lo marca y, si hay un despacho (`marks.dispatches`), emite el miembro o el helper de runtime indicado.

