import { UserMemberResolver } from "./UserMemberResolver";
import { CompilationContext } from "../../model/CompilationContext";
import { BaseNode, CallNode, Symbol, SymbolKind, TokenType } from "../../model/types";
import { isAccessNode, isIdentificatorNode } from "../../ast.guards";

/**
 * Finds the function, method or constructor of the file that a call runs. It looks names up in the
 * symbol table, so the rule that asks has to be walking with the scopes entered.
 */
export class CallTargetResolver<T extends string, N extends BaseNode<T>> {
    private readonly members: UserMemberResolver<T>;

    constructor (private readonly context: CompilationContext<T>) {
        this.members = new UserMemberResolver(context);
    }

    /**
     * @returns The declaration `call` targets and the name to show for it, or `undefined` if it
     * isn't a function, method or class declared in the file.
     */
    public resolve (call: CallNode<T, N>): { symbol: Symbol; name: string } | undefined {
        const callee = call.object;
        const symbolTable = this.context.symbolTable;

        if (isIdentificatorNode(callee)) {
            const symbol = symbolTable.lookup(callee.value);

            if (symbol?.kind === SymbolKind.Function) return { symbol, name: callee.value };

            const constructor = symbol?.kind === SymbolKind.Class ? this.constructorOf(callee.value) : undefined;
            return constructor ? { symbol: constructor, name: callee.value } : undefined;
        }

        if (callee.type === TokenType.Super) {
            const parent = symbolTable.currentSuperClass;
            const constructor = parent === undefined ? undefined : this.constructorOf(parent);

            return constructor && parent !== undefined ? { symbol: constructor, name: parent } : undefined;
        }

        if (!isAccessNode(callee)) return undefined;

        const symbol = this.members.resolve(callee, this.context.inferrer.infer(callee.object));
        return symbol?.kind === SymbolKind.Function ? { symbol, name: callee.property } : undefined;
    }

    /**
     * The constructor `nuevo` runs for a class: its own, or else the nearest one up its chain of
     * parents. A parent that isn't a class of the file ends the search, and a cycle in the chain
     * is cut, so a broken hierarchy leaves the call unchecked instead of hanging.
     * @param {string} className - A class of the file.
     * @returns {Symbol | undefined} The constructor, or `undefined` if no class of the chain declares one.
     */
    private constructorOf (className: string): Symbol | undefined {
        const classes = this.context.symbolTable.classes;

        for (const current of classes.chainOf(className)) {
            const own = classes.ownMember(current, current);
            if (own?.kind === SymbolKind.Function) return own;
        }

        return undefined;
    }
}
