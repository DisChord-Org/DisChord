import { Directory } from '../../utils/Directory';
import { SymbolTable } from './SymbolsTable';
import { KeyWords } from '../KeywordsManager';
import { CodeProvider } from '../CodeProvider';
import { CoreLibUtils } from '../corelib/CoreLibUtils';
import { CoreLibDispatch } from '../corelib/CoreLibDispatch';
import type { TypeInferrer } from '../Analyzer/inferrers/TypeInferrer';
import type { BaseNode } from './types';

/**
 * Shared state context passed through compiler pipeline phases.
 *
 * @interface CompilationContext
 * @template T
 */
export interface CompilationContext<T extends string = string> {
    symbolTable: SymbolTable;
    keywordsManager: KeyWords<T>;
    codeProvider: CodeProvider;
    /** Root of the project being compiled. */
    projectRoot: Directory;
    /** Where every compiled file of the project goes; it may not exist yet. */
    distDir: string;
    /** Where the file being compiled is written: `distDir`, or what `--out-dir` says. */
    outputDir: string;
    extraFiles: Map<string, string>;
    /** Directories (absolute paths) the compiled project needs to exist, empty or not. */
    extraDirectories: Set<string>;
    /** Lookups over the core library of the dialect being compiled. */
    coreLib: CoreLibUtils<string>;
    /** How a call on a receiver of ambiguous type is emitted, over the same table as `coreLib`. */
    coreLibDispatch: CoreLibDispatch<string>;
    /** The type inferrer shared by every rule of the compilation; created on first use. */
    inferrer: TypeInferrer<T, BaseNode<T>>;
}
