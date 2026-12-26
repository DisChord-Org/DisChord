import { ASTNode, BaseNode, ConditionNode, FunctionNode, ReturnNode, TokenType, TryNode } from "../../model/types";
import { isFunctionNode } from "../../ast.guards";
import { DataType, PrimitiveDataType, UnionDataType, VoidDataType } from "../../model/DataType";
import { CompilationContext } from "../../model/CompilationContext";
import { TypeInferrer } from "./TypeInferrer";

/**
 * What one function being walked has returned so far.
 */
interface ReturnFrame {
    /** The function's name, or `undefined` if it declares its return type or is a constructor: nothing is inferred then. */
    readonly name: string | undefined;
    readonly types: DataType[];
    unknown: boolean;
}

/**
 * Infers the return type of the functions that declare none, from what their `devolver`s return, and
 * records it in the `returns` of the function's signature, where `CallInferrer` reads it:
 *  - a declared return type always wins, and a constructor has none;
 *  - if any `devolver` returns a value of no inferrable type (a parameter without a type, a call to
 *    something unknown, a recursive call...), the type of the function is unknown;
 *  - otherwise it is the type of its values, or the union of them if they differ, plus `indefinido` if the
 *    function can reach its end without a `devolver` (see {@link alwaysReturns});
 *  - a `devolver` without a value returns `indefinido`;
 *  - a function with no `devolver` at all returns `nada`, so using its value is an error;
 *  - an async function gives the type of the value it resolves to, not a promise.
 * The walk of the tree calls {@link enter} and {@link exit}; what a call to a function infers depends on
 * the others, so the walk is repeated while {@link changed} says a type did.
 */
export class ReturnTypeInference<T extends string, N extends BaseNode<T>> {
    private readonly frames: ReturnFrame[] = [];
    private changedInPass = false;

    constructor (
        private readonly context: CompilationContext<T>,
        private readonly typeInferrer: TypeInferrer<T, N>
    ) {}

    /**
     * Starts a new walk of the tree.
     */
    public beginPass (): void {
        this.frames.length = 0;
        this.changedInPass = false;
    }

    /**
     * @returns {boolean} Whether the walk changed the inferred return type of some function.
     */
    public get changed (): boolean {
        return this.changedInPass;
    }

    /**
     * Opens a frame for a function, or records the value of a `devolver` in the one it belongs to.
     */
    public enter (node: ASTNode<T, N>): void {
        if (isFunctionNode(node)) {
            const infers = !node.returnType && !node.metadata.isConstructor;
            this.frames.push({ name: infers ? node.id : undefined, types: [], unknown: false });
            return;
        }

        if (node.type !== TokenType.Devolver || this.frames.length === 0) return;

        const frame = this.frames[this.frames.length - 1];
        const value = (node as ReturnNode<T, N>).object;
        const type = value ? this.typeInferrer.infer(value) : PrimitiveDataType.Indefinido;

        if (!type || type instanceof VoidDataType) frame.unknown = true;
        else frame.types.push(type);
    }

    /**
     * Closes the frame of a function and records the type it came to, with its scope still open.
     */
    public exit (node: ASTNode<T, N>): void {
        if (!isFunctionNode(node)) return;

        const frame = this.frames.pop();
        if (!frame || frame.name === undefined) return;

        const signature = this.context.symbolTable.lookup(frame.name)?.signature;
        if (!signature) return;

        if (frame.types.length > 0 && !this.alwaysReturns((node as FunctionNode<T, N>).body)) frame.types.push(PrimitiveDataType.Indefinido);

        const inferred = frame.unknown ? undefined : frame.types.length === 0 ? VoidDataType.Void : UnionDataType.ofTypes(frame.types);

        if (signature.returns?.format() === inferred?.format()) return;

        signature.returns = inferred;
        this.changedInPass = true;
    }

    /**
     * Whether every path through some statements ends in a `devolver` or a `lanzar`: one of them is one, a
     * `si` with an `sino` where every branch does, or an `intentar` whose body and `capturar` both do. A
     * loop may not run at all, so it never counts, and a function declared inside is another function.
     * @param {ASTNode<T, N>[]} statements - The statements of a body or a branch.
     * @private
     */
    private alwaysReturns (statements: ASTNode<T, N>[]): boolean {
        return statements.some(statement => {
            if (statement.type === TokenType.Devolver || statement.type === TokenType.LANZAMIENTO) return true;

            if (statement.type === TokenType.INTENTO) {
                const { body, handler } = statement as TryNode<T, N>;
                return this.alwaysReturns(body) && this.alwaysReturns(handler.body);
            }

            if (statement.type !== TokenType.CONDICION) return false;

            const { consequent, alternate } = statement as ConditionNode<T, N>;
            if (!alternate) return false;

            return this.alwaysReturns(consequent) && this.alwaysReturns(Array.isArray(alternate) ? alternate : [ alternate ]);
        });
    }
}
