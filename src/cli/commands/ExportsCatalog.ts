import { ClassNode, DeclaredName, FunctionNode, Location, TokenType, VariableNode } from '../../chord/model/types';
import { DisChordASTNode, DisChordNode, DisChordNodeType } from '../../dischord/types';

/** A parameter of an exported function or constructor. `type` is the one written after `tipo`, if any. */
export interface ExportedParameter {
    name: string;
    type?: string;
}

/**
 * A name a file exports, or a member of an exported class: what it is, where its name is written, in the
 * shape of the `declarations` of `--emit ast`, and its signature.
 */
export interface ExportedName {
    kind: string;
    name: string;
    start?: Location;
    end?: Location;
    params?: ExportedParameter[];
    returns?: string;
    type?: string;
    async?: boolean;
    static?: boolean;
    superClass?: string;
    members?: ExportedName[];
}

/**
 * What the `exportar` of a file offer to whoever imports it, read from its syntax tree, for an editor to
 * complete them.
 * @class ExportsCatalog
 */
export class ExportsCatalog {
    constructor (
        private readonly ast: readonly DisChordASTNode[],
        private readonly declarations: readonly DeclaredName[]
    ) {}

    /** @returns {ExportedName[]} In the order the `exportar` are written. */
    public entries (): ExportedName[] {
        return this.ast.flatMap(node => {
            if (node.type !== TokenType.Exportar) return [];

            const exported = (node as unknown as { object: DisChordASTNode }).object;
            const entry = this.describe(exported) ?? this.named(exported);

            return entry ? [ entry ] : [];
        });
    }

    /** `exportar nombre`: the declaration of the file it points at. */
    private named (node: DisChordASTNode): ExportedName | undefined {
        if (node.type !== TokenType.IDENTIFICADOR) return undefined;

        const name = (node as unknown as { value: string }).value;
        const declared = this.ast.find(other => (other as unknown as { id?: string }).id === name);

        if (declared) return this.describe(declared);

        // what is left is a name brought by an `importar`, passed on
        const found = this.declarations.find(entry => entry.name === name && !entry.container);

        return found && { kind: found.kind, name, start: found.start, end: found.end };
    }

    private describe (node: DisChordASTNode): ExportedName | undefined {
        if (node.type === TokenType.Funcion) return this.callable('function', node as unknown as FunctionNode<DisChordNodeType, DisChordNode>);

        if (node.type === TokenType.VARIABLE) {
            const variable = node as unknown as VariableNode<DisChordNodeType, DisChordNode>;

            return { kind: 'variable', name: variable.id, ...this.rangeOf(variable.id), ...(variable.dataType && { type: variable.dataType.format() }) };
        }

        if (node.type !== TokenType.Clase) return undefined;

        const { id, superClass, body } = node as unknown as ClassNode<DisChordNodeType, DisChordNode>;
        const members = body.flatMap(member => {
            if (member.type === TokenType.Funcion) {
                const method = member as unknown as FunctionNode<DisChordNodeType, DisChordNode>;

                return [ this.callable(method.metadata.isConstructor ? 'constructor' : 'method', method, id) ];
            }

            if (member.type !== TokenType.PROPIEDAD) return [];

            const property = member as unknown as { id: string; isStatic?: boolean };

            return [ { kind: 'property', name: property.id, ...this.rangeOf(property.id, id), ...(property.isStatic && { static: true }) } ];
        });

        return { kind: 'class', name: id, ...this.rangeOf(id), ...(superClass && { superClass }), members };
    }

    private callable (kind: string, node: FunctionNode<DisChordNodeType, DisChordNode>, container?: string): ExportedName {
        const params = node.params.map((name, index) => {
            const type = node.paramTypes?.[index];

            return { name, ...(type && { type: type.format() }) };
        });

        return {
            kind,
            name: node.id,
            ...this.rangeOf(node.id, container),
            params,
            ...(node.returnType && { returns: node.returnType.format() }),
            ...(node.metadata.isAsync && { async: true }),
            ...(node.metadata.isStatic && { static: true })
        };
    }

    /** Where the name is written: a top-level one, or a member of `container`. */
    private rangeOf (name: string, container?: string): { start?: Location; end?: Location } {
        const found = this.declarations.find(entry => entry.name === name && entry.container === container);

        return found ? { start: found.start, end: found.end } : {};
    }
}
