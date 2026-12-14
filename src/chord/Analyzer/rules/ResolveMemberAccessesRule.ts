import { AnalysisRule } from "../AnalysisRule";
import { ASTNode, AccessNode, AssignmentNode, BaseNode, CallNode, CompilerMetadata, NewNode, TokenType } from "../../model/types";
import { isAccessNode, isIdentificatorNode } from "../../ast.guards";
import { AnyDataType, DataType, UnionDataType } from "../../model/DataType";
import { ResolvedMember } from "../../corelib";
import { OpenReceiver } from "../utils/OpenReceiver";

/**
 * What a member access is used as, told by its parent: the callee of a call, the target of an
 * assignment, or otherwise a read.
 */
enum AccessRole {
    Read,
    Callee,
    Assignment
}

/**
 * Decides the name every non-static member access is emitted with, and records it in the
 * `SymbolTable` for `AccessVisitor` to read — the analyzer decides, the generator translates.
 * The name is the JavaScript name of the core library member the access stands for (resolved
 * through the type of its receiver), or the name as written when it stands for none, when a class
 * of the file declares a member of that name on a receiver of unknown type, or when, on such a
 * receiver, the access is used as a field: a method not called, or a property assigned. On an open
 * receiver (see `OpenReceiver`) a property read is emitted through a runtime helper, and through
 * `super`, with a parent class from another file, as whichever of the names the parent has. What an
 * access is used as is told by its parent, which the walk visits first: the callee of a call, the
 * target of an assignment (only the outer access of `p.dia.mes es 3`), or otherwise a read. A static
 * core library access is left alone, except that an instance member reached through its class
 * (`Texto.limpiar`) is rejected, and so is a method read without calling it, or a property called, on a
 * receiver of known class.
 *
 * Runs after every variable's type is resolved, walking the tree with the same scopes as the
 * earlier passes.
 */
export class ResolveMemberAccessesRule<T extends string, N extends BaseNode<T>> extends AnalysisRule<T, N> {
    /**
     * Accesses seen as the callee of a call or as the target of an assignment, by the time the walk
     * reaches them.
     */
    private readonly callees: WeakSet<object> = new WeakSet();
    private readonly targets: WeakSet<object> = new WeakSet();

    /** Calls that follow `nuevo`: what they name is a constructor, never a translated member. */
    private readonly constructed: WeakSet<object> = new WeakSet();
    private readonly constructors: WeakSet<object> = new WeakSet();

    private readonly receivers: OpenReceiver<T> = new OpenReceiver(this.context);

    /**
     * @override
     */
    check (nodes: ASTNode<T, N>[]): void {
        this.walkScoped(nodes, current => this.enter(current));
    }

    private enter (node: ASTNode<T, N>): void {
        this.trackRole(node);

        if (isAccessNode(node)) this.resolveAccess(node);
    }

    /**
     * Remembers the access that `node` (a call or an assignment) uses as its callee or target, so it
     * is known by the time the walk reaches it.
     * @private
     */
    private trackRole (node: ASTNode<T, N>): void {
        if (node.type === TokenType.Nuevo) {
            this.constructed.add((node as NewNode<T, N>).object);
        } else if (node.type === TokenType.LLAMADA) {
            const callee = (node as CallNode<T, N>).object;
            if (isAccessNode(callee)) this.callees.add(callee);
            if (isAccessNode(callee) && this.constructed.has(node)) this.constructors.add(callee);
        } else if (node.type === TokenType.ASIGNACION) {
            const target = (node as AssignmentNode<T, N>).left;
            if (isAccessNode(target)) this.targets.add(target);
        }
    }

    private roleOf (access: AccessNode<T, N>): AccessRole {
        if (this.callees.has(access)) return AccessRole.Callee;

        return this.targets.has(access) ? AccessRole.Assignment : AccessRole.Read;
    }

    /**
     * Validates the use of a core library member and marks the access with the name it is emitted as.
     * @private
     */
    private resolveAccess (node: AccessNode<T, N>): void {
        const symbolTable = this.context.symbolTable;
        const staticMember = this.context.coreLib.resolveStatic(node);

        if (staticMember) {
            this.checkInstanceMemberOnClass(node, staticMember);
            symbolTable.marks.statics.set(node, staticMember.member.transpile);
            
            return;
        }

        const receiverType = this.inferrer.infer(node.object);
        const declaredByUser = symbolTable.classes.hasMemberNamed(node.property);
        const open = this.receivers.isOpen(node, receiverType);
        // on an open receiver the runtime picks between the written name and the JavaScript one
        const resolved = this.context.coreLib.resolveInstanceMember(node, receiverType, declaredByUser && !open);

        const role = this.roleOf(node);
        if (resolved && receiverType && !declaredByUser) this.checkUse(node, resolved, receiverType, role);
        const isUnknownReceiver = open || !receiverType || receiverType instanceof AnyDataType;
        const isFieldUse = resolved && isUnknownReceiver && (resolved.isProperty ? role !== AccessRole.Read : role !== AccessRole.Callee);
        const isWritten = !resolved || isFieldUse || (open && this.constructors.has(node));

        symbolTable.marks.members.set(node, isWritten ? node.property : resolved.member.transpile);

        if (node.object.type === TokenType.Super) {
            this.resolveSuperAccess(node, role);
            return;
        }

        if (resolved?.isProperty && isUnknownReceiver && role === AccessRole.Read) {
            const dispatch = this.context.coreLibDispatch.resolveUnknownPropertyDispatch(node);
            if (dispatch && 'helper' in dispatch) symbolTable.marks.memberHelpers.set(node, dispatch.helper);
        }
    }

    /**
     * A parent class from another file may declare the name itself, or inherit the JavaScript member
     * (`extiende Mapa` over there), so a call or a property read tries both. With a parent that
     * declares the name in this file, or that is a core library class, the name already decided stays.
     * @private
     */
    private resolveSuperAccess (access: AccessNode<T, N>, role: AccessRole): void {
        const symbolTable = this.context.symbolTable;
        const currentClass = symbolTable.getMetadata(CompilerMetadata.CurrentClass);
        let parent = currentClass === undefined ? undefined : symbolTable.classes.superClassOf(currentClass);

        if (parent === undefined || symbolTable.classes.findMember(parent, access.property)) return;

        while (parent !== undefined && symbolTable.classes.isUserClass(parent)) parent = symbolTable.classes.superClassOf(parent);
        if (parent === undefined || this.context.coreLib.isClassName(parent)) return;

        const members = this.context.coreLib.resolveInstanceMembers(access);
        const used = members.filter(found => role === (found.isProperty ? AccessRole.Read : AccessRole.Callee));
        const names = [ ...new Set([ access.property, ...used.map(found => found.member.transpile) ]) ];

        if (names.length > 1) symbolTable.marks.superFallbacks.set(access, names);
    }

    /**
     * @returns {string} The class a core library member belongs to, from its qualified name.
     * @private
     */
    private static classNameOf (member: ResolvedMember): string {
        return member.qualifiedName.split('.')[0];
    }

    /**
     * On a receiver whose class is known, a core library method must be called and a property must not
     * be: anything else would be emitted as JavaScript that doesn't do what was written (`f.dia` as the
     * function `f.getDate`, `t.longitud()` as a call of a number). A receiver of unknown type, a union
     * or `cualquiera` is not checked. A method assigned to is left as it was.
     * @throws {DisChordError} If the member is used the wrong way.
     * @private
     */
    private checkUse (access: AccessNode<T, N>, resolved: ResolvedMember, receiverType: DataType, role: AccessRole): void {
        if (receiverType instanceof AnyDataType || receiverType instanceof UnionDataType) return;

        const className = ResolveMemberAccessesRule.classNameOf(resolved);

        if (!resolved.isProperty && role === AccessRole.Read) this.fail(`'${access.property}' es un método de ${className}: llámalo con paréntesis, ${access.property}()`, access);
        if (resolved.isProperty && role === AccessRole.Callee) this.fail(`'${access.property}' es una propiedad de ${className}, no un método`, access);
    }

    /**
     * An instance member of a core library class can't be reached through the class itself
     * (`Texto.limpiar`, `Mapa.tiene`): there is no instance for it to act on. A name the file declares
     * itself is not the class.
     * @throws {DisChordError} If the member isn't static.
     * @private
     */
    private checkInstanceMemberOnClass (access: AccessNode<T, N>, member: ResolvedMember): void {
        if (member.member.static || (isIdentificatorNode(access.object) && this.context.symbolTable.lookup(access.object.value))) return;

        const className = ResolveMemberAccessesRule.classNameOf(member);
        const kind = member.isProperty ? 'una propiedad' : 'un método';

        this.fail(`'${access.property}' es ${kind} de instancia de ${className}, no se puede usar sobre la clase`, access);
    }
}
