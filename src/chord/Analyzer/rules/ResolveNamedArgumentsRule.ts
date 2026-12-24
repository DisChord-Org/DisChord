import { AnalysisRule } from "../AnalysisRule";
import { CallTargetResolver } from "../utils/CallTargetResolver";
import { ASTNode, BaseNode, CallNode, LiteralNode, TokenType } from "../../model/types";
import { PrimitiveDataType } from "../../model/DataType";

/**
 * Puts the arguments written with a name (`saludar(veces es 2)`) in the position of their
 * parameter, so the rules that follow and the generator only see positional calls. A parameter
 * skipped in the middle gets `indefinido`; the ones after the last argument given are left out.
 *
 * The names are those of the declaration the call resolves to in this file, so a call to an
 * imported function, to the core library or to a value without a type cannot use them. The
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

        const resolved = this.targets.resolve(call);
        const signature = resolved?.symbol.signature;

        if (!resolved || !signature) {
            this.fail("Los argumentos con nombre solo sirven al llamar a una función, método o constructor declarado en este fichero", call);
        }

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
            const index = signature.names.indexOf(name);

            if (index === -1) this.fail(`'${resolved.name}' no tiene ningún parámetro '${name}'`, call);
            if (ordered[index]) this.fail(`El parámetro '${name}' de '${resolved.name}' recibe dos argumentos`, call);

            ordered[index] = argument;
        });

        call.params = Array.from(ordered, (argument, index) => {
            if (argument) return argument;

            const type = signature.params[index];
            if (type && !type.isAssignableFrom(PrimitiveDataType.Indefinido)) this.fail(`Falta el argumento '${signature.names[index]}' de '${resolved.name}'`, call);

            return { type: TokenType.LITERAL, value: undefined, raw: TokenType.Indefinido, location: call.location } as LiteralNode<T> as ASTNode<T, N>;
        });

        delete call.paramNames;
    }
}
