import { AccessNode, AccessNodeByIndex, ASTNode, BaseNode, CallNode, PrimitiveType, TokenType } from "../../model/types";
import { isAccessNode, isCallNode, isIdentificatorNode } from "../../ast.guards";
import { AnyDataType, DataType, PrimitiveDataType, UnionDataType, UserClassDataType } from "../../model/DataType";
import { CompilationContext } from "../../model/CompilationContext";

/**
 * Tells whether the receiver of a member access is open: what it holds is only known when the program
 * runs, so its own member of the written name has to win over the JavaScript one the name stands for
 * (an instance of a class of another file with its own `claves`). Used by the analysis steps that emit
 * a call or a property read through the runtime, so they agree on which ones.
 */
export class OpenReceiver<T extends string> {
    constructor (private readonly context: CompilationContext<T>) {}

    /**
     * Open is a receiver with no type or `cualquiera`, a union with a member whose fields are not
     * known (`cualquiera`, `bdo`, a class of the file that doesn't declare the name), and what a member of an open receiver gives
     * (`t.filtrar(x).mapear(y)`): its type is guessed from the name, so it says nothing of what `t` really
     * gave. `esta`, `super`, a core library class and a member that a class of the file declares and is
     * reached by the class name are never open.
     *
     * @param {AccessNode<T, N>} access - The member access.
     * @param {DataType} [type] - The inferred type of `access.object`, if known.
     * @returns {boolean} Whether the receiver is open.
     */
    public isOpen<N extends BaseNode<T>> (access: AccessNode<T, N>, type: DataType | undefined): boolean {
        if (access.object.type === TokenType.Esta || access.object.type === TokenType.Super) return false;
        if (this.context.coreLib.resolveStatic(access) || this.namesClass(access)) return false;
        if (this.comesFromOpen(access.object)) return true;

        if (type instanceof UnionDataType) return type.members.some(member => this.isUnknownMember(member, access.property));

        return type === undefined || type instanceof AnyDataType;
    }

    /** Whether a value is what a member of an open receiver gives, or an element of it. */
    private comesFromOpen<N extends BaseNode<T>> (node: ASTNode<T, N>): boolean {
        if (node.type === TokenType.ACCESO_POR_INDICE) return this.comesFromOpen((node as AccessNodeByIndex<T, N>).object);

        const member = isCallNode(node) ? (node as CallNode<T, N>).object : node;

        return isAccessNode(member) && this.isOpen(member, this.context.inferrer.infer(member.object));
    }

    private isUnknownMember (type: DataType, property: string): boolean {
        if (type instanceof UserClassDataType) return !this.context.symbolTable.classes.findMember(type.name, property);

        return type instanceof AnyDataType || PrimitiveDataType.is(type, PrimitiveType.BDO);
    }

    private namesClass<N extends BaseNode<T>> (access: AccessNode<T, N>): boolean {
        if (!isIdentificatorNode(access.object)) return false;

        const symbolTable = this.context.symbolTable;
        const name = access.object.value;

        if (symbolTable.classes.isUserClass(name)) return !!symbolTable.classes.findMember(name, access.property);

        return this.context.coreLib.isClassName(name) && !symbolTable.lookup(name);
    }
}
