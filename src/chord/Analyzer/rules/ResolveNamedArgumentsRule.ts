import { AnalysisRule } from "../AnalysisRule";
import { CallTargetResolver } from "../utils/CallTargetResolver";
import { ASTNode, BaseNode, CallNode, ImportedParameter, LiteralNode, SymbolKind, TokenType } from "../../model/types";
import { PrimitiveDataType } from "../../model/DataType";
import { isAccessNode, isIdentificatorNode } from "../../ast.guards";

/**
 * Puts the arguments written with a name (`saludar(veces es 2)`) in the position of their
 * parameter, so the rules that follow and the generator only see positional calls. A parameter
 * skipped in the middle gets `indefinido`; the ones after the last argument given are left out.
 *
 * The names are those of the declaration the call resolves to in this file, or those of what is imported
 * from a module whose Chord source is at hand: a function, a class, its `@fijar` methods, or a function
 * of a module imported without braces. A call to anything else, such as the
 * core library or a value without a type, cannot use them. The
 * arguments are evaluated in the order of the parameters, not in the one they were written in.
 */
export class ResolveNamedArgumentsRule<T extends string, N extends BaseNode<T>> extends AnalysisRule<T, N> {
    private readonly targets: CallTargetResolver<T, N> = new CallTargetResolver(this.context);

    /**
     * @override
     */
    check (nodes: ASTNode<T, N>[]): void {
        this.walkScoped(nodes, current => {
            if (current.type === TokenType.LLAMADA) this.order(current as CallNode<T, N>);
        });
    }

    /**
     * @throws {DisChordError} If the parameters of the callee are not known, or an argument does not match one.
     * @private
     */
    private order (call: CallNode<T, N>): void {
        const names = call.paramNames;
        if (!names) return;

        const target = this.parametersOf(call);

        if (!target) this.fail("Los argumentos con nombre solo sirven al llamar a una función, método o constructor de este fichero, o a algo importado de un fichero .chord", call);

        const ordered: (ASTNode<T, N> | undefined)[] = [];
        let named = false;

        call.params.forEach((argument, position) => {
            const name = names[position];

            if (name === undefined) {
                if (named) this.fail("Los argumentos por posición van antes que los que llevan nombre", call);
                ordered[position] = argument;
                return;
            }

            named = true;
            const index = target.params.findIndex(param => param.name === name);

            if (index === -1) this.fail(`'${target.name}' no tiene ningún parámetro '${name}'`, call);
            if (ordered[index]) this.fail(`El parámetro '${name}' de '${target.name}' recibe dos argumentos`, call);

            ordered[index] = argument;
        });

        call.params = Array.from(ordered, (argument, index) => {
            if (argument) return argument;

            const param = target.params[index];
            if (!param.optional) this.fail(`Falta el argumento '${param.name}' de '${target.name}'`, call);

            return { type: TokenType.LITERAL, value: undefined, raw: TokenType.Indefinido, location: call.location } as LiteralNode<T> as ASTNode<T, N>;
        });

        delete call.paramNames;
    }

    /**
     * @returns The name and parameters of what `call` runs, or `undefined` if they are not known.
     * @private
     */
    private parametersOf (call: CallNode<T, N>): { name: string; params: readonly ImportedParameter[] } | undefined {
        const resolved = this.targets.resolve(call);
        const signature = resolved?.symbol.signature;

        if (resolved && signature) {
            const params = signature.names.map((name, index) => {
                const type = signature.params[index];
                return { name, optional: !type || type.isAssignableFrom(PrimitiveDataType.Indefinido) };
            });

            return { name: resolved.name, params };
        }

        if (isIdentificatorNode(call.object)) {
            const imported = this.context.symbolTable.lookup(call.object.value);
            const params = imported?.kind === SymbolKind.Declaration ? imported.metadata.importedParams : undefined;

            return params && { name: call.object.value, params };
        }

        if (!isAccessNode(call.object) || !isIdentificatorNode(call.object.object)) return undefined;

        const owner = this.context.symbolTable.lookup(call.object.object.value);
        const params = owner?.metadata.importedMembers?.get(call.object.property)?.params;

        return params && { name: call.object.property, params };
    }
}
