import { AnyDataType, DataType, PrimitiveDataType } from "../model/DataType";
import { CoreLibMember, CoreLibParameter } from "./corelib.types";

/** The flags a parameter may have; one left out is `false`. */
export interface CoreLibParameterFlags {
    readonly optional?: true;
    readonly rest?: true;
    readonly receiverElement?: true;
}

/** The flags a member may have besides being static; one left out is `false`. */
export interface CoreLibMemberOptions {
    readonly runtime?: true;
    readonly async?: true;
    readonly returnsSameList?: true;
    readonly checksArguments?: true;
}

/**
 * Builders for every member of the core library classes and for their parameters. A member only gets
 * the keys it needs, always in the same order, so a table reads the same however a call is written.
 */
export class CoreLibMembers {
    /**
     * A parameter of a member.
     * @param {string} name - Name that describes it; arguments are passed by position.
     * @param {DataType} type - The type its argument must have.
     * @param {CoreLibParameterFlags} [flags] - Whether it can be left out, takes every argument left or is an element of the receiver.
     * @returns {CoreLibParameter} The parameter.
     */
    public static param (name: string, type: DataType, flags: CoreLibParameterFlags = {}): CoreLibParameter {
        return {
            name,
            type,
            ...(flags.optional && { optional: true }),
            ...(flags.rest && { rest: true }),
            ...(flags.receiverElement && { receiverElement: true })
        };
    }

    /** A parameter of type `texto`. See {@link param}. */
    public static text (name: string, flags?: CoreLibParameterFlags): CoreLibParameter {
        return CoreLibMembers.param(name, PrimitiveDataType.Texto, flags);
    }

    /** A parameter of type `numero`. See {@link param}. */
    public static number (name: string, flags?: CoreLibParameterFlags): CoreLibParameter {
        return CoreLibMembers.param(name, PrimitiveDataType.Numero, flags);
    }

    /** A parameter of type `cualquiera`. See {@link param}. */
    public static any (name: string, flags?: CoreLibParameterFlags): CoreLibParameter {
        return CoreLibMembers.param(name, AnyDataType.Any, flags);
    }

    /**
     * A method called on an instance of the class.
     * @param {string} transpile - The JavaScript it is emitted as.
     * @param {DataType} returns - The type of what it answers (once awaited, if `async`).
     * @param {CoreLibParameter[]} params - Its parameters.
     * @param {string} doc - What it does, in the language of the user.
     * @param {CoreLibMemberOptions} [options] - Its other flags.
     * @returns {CoreLibMember} The member.
     */
    public static method (transpile: string, returns: DataType, params: CoreLibParameter[], doc: string, options: CoreLibMemberOptions = {}): CoreLibMember {
        return CoreLibMembers.member(transpile, returns, false, options, params, doc);
    }

    /** A method called on the class itself (`Mates.absoluto`). See {@link method}. */
    public static staticMethod (transpile: string, returns: DataType, params: CoreLibParameter[], doc: string, options: CoreLibMemberOptions = {}): CoreLibMember {
        return CoreLibMembers.member(transpile, returns, true, options, params, doc);
    }

    /**
     * A value read on an instance of the class, without a call (`texto.longitud`).
     * @param {string} transpile - The JavaScript it is emitted as.
     * @param {DataType} returns - The type of the value.
     * @param {string} doc - What it is, in the language of the user.
     * @param {CoreLibMemberOptions} [options] - Its other flags.
     * @returns {CoreLibMember} The member.
     */
    public static property (transpile: string, returns: DataType, doc: string, options: CoreLibMemberOptions = {}): CoreLibMember {
        return CoreLibMembers.member(transpile, returns, false, options, undefined, doc);
    }

    /** A value read on the class itself (`Mates.PI`, `cliente.nombre`). See {@link property}. */
    public static staticProperty (transpile: string, returns: DataType, doc: string, options: CoreLibMemberOptions = {}): CoreLibMember {
        return CoreLibMembers.member(transpile, returns, true, options, undefined, doc);
    }

    /** The member, with a key for each flag that is set and `params` only for a method. */
    private static member (transpile: string, returns: DataType, isStatic: boolean, options: CoreLibMemberOptions, params: CoreLibParameter[] | undefined, doc: string): CoreLibMember {
        return {
            transpile,
            returns,
            ...(isStatic && { static: true }),
            ...(options.runtime && { runtime: true }),
            ...(options.async && { async: true }),
            ...(options.returnsSameList && { returnsSameList: true }),
            ...(options.checksArguments && { checksArguments: true }),
            ...(params && { params }),
            doc
        };
    }
}
