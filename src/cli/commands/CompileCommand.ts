import path from 'path';

import { GlobalCLIOptions } from '../Program';
import { CompilerConfig, FileSystem } from '../../utils/FileSystem';
import Prettifier from '../../utils/Prettifier';
import { BaseChordError } from '../../errors/BaseChordError';
import { Diagnostic } from '../../errors/types';
import { DisChordError } from '../../errors/DisChordError';
import { File } from '../../utils/File';
import { Stdin } from '../../utils/Stdin';
import { Directory } from '../../utils/Directory';
import { ExitCode } from '../ExitCode';
import { FileCompiler, FileCompilation } from './FileCompiler';
import { EmitPhase } from './EmitPhase';
import { RunCommand } from './RunCommand';
import { MissingIntentsCheck } from '../../dischord/Analyzer/MissingIntentsCheck';
import { IntentFacts } from '../../dischord/Analyzer/IntentFacts';

/**
 * What compiling a whole project gathers: the content to write by absolute path, the directories
 * to create, and what each file tells about the Gateway Intents of the bot.
 */
type Compilation = {
    outputs: Map<string, string>;
    extraDirectories: Set<string>;
    intentFacts: IntentFacts[];
};

/** What compiling one file gives: where its output belongs and what the compilation produced. */
type CompiledFile = {
    target: string;
    compiled: FileCompilation;
};

/**
 * Command handler responsible for orchestrating project compilation and execution.
 *
 * @class CompileCommand
 */
export class CompileCommand {
    /** Absolute paths of every file written during the current compile, see `removeStaleOutputs` */
    private emitted = new Set<string>();

    /** The warnings of the current compile: they never stop it. `MissingIntentsCheck` runs here, over every file at once, since an analyzer rule sees one file. */
    private warnings: DisChordError[] = [];

    /**
     * Executes the main compilation process and optionally runs the generated code. With `--json`
     * nothing is printed but a single document holding the diagnostics (and, with `--emit`, what
     * was asked to be emitted): the errors and the warnings, each with its `severity`. `ok` says
     * there is no error; a warning alone leaves it `true` and the exit code at 0.
     *
     * @param {string} rawPath - Raw path string passed from CLI arguments.
     * @param {GlobalCLIOptions} options - Parsed Commander options.
     * @returns {Promise<void>}
     */
    public async execute(rawPath: string, options: GlobalCLIOptions): Promise<void> {
        if (options.emit) options = { ...options, json: true, check: true };

        if (!options.json) {
            await this.compile(rawPath, options);
            return;
        }

        const diagnostics: Diagnostic[] = [];
        let emitted: object | undefined;

        try {
            emitted = await this.compile(rawPath, options);
        } catch (error) {
            diagnostics.push(BaseChordError.diagnosticOf(error));
            process.exitCode = ExitCode.of(error);
        }

        diagnostics.push(...this.warnings.map(warning => warning.toDiagnostic('warning')));

        console.log(JSON.stringify({ ok: !diagnostics.some(diagnostic => diagnostic.severity === 'error'), diagnostics, ...emitted }));
    }

    /**
     * Runs the compilation pipeline over every file of the project.
     *
     * @private
     * @param {string} rawPath - Raw path string passed from CLI arguments.
     * @param {GlobalCLIOptions} options - Parsed Commander options.
     * @returns {Promise<object | undefined>} What `--emit` asked for, if it did.
     */
    private async compile(rawPath: string, options: GlobalCLIOptions): Promise<object | undefined> {
        const stdinFile = options.stdin ? await Stdin.readAsFile(options.stdinFilepath) : undefined;

        if (stdinFile) options = { ...options, check: true };

        const config = stdinFile ? FileSystem.layoutOf(stdinFile) : FileSystem.configure(rawPath);
        this.emitted.clear();

        if (options.emit) return EmitPhase.run(options.emit, config, options);

        FileSystem.assertEsmProject(config.projectRoot);

        // a check of one file is about that file alone, even when it is the entry of a project
        const files = stdinFile ? [stdinFile] : FileSystem.getChordFiles(config.input, options.check === true);

        this.log(options, `Compilando proyecto: ${config.projectRoot}`);

        const { outputs, extraDirectories, intentFacts } = this.compileAll(files, config, options);

        // a file checked alone (`--stdin` always is one) is not the whole bot: its events would be judged against no `encender bot`
        const wholeBot = !(options.check && config.input instanceof File);

        if (wholeBot) this.warn(new MissingIntentsCheck(config.projectRoot).warnings(intentFacts), config, options);

        if (options.check) return undefined;

        await this.writeOutputs(outputs);

        this.removeStaleOutputs(config, options);

        // after the cleanup, which also drops directories left empty
        extraDirectories.forEach(directory => Directory.create(directory));

        if (options.run) await this.executeTarget(config, options);

        return undefined;
    }

    /**
     * Compiles every file of the project, synchronously and in order, and gathers what has to be
     * written: nothing is written here, so a file that fails to compile leaves `dist/` untouched
     * and the first error is always the one of the first failing file.
     *
     * @private
     * @param {File[]} files - The .chord files of the project.
     * @param {CompilerConfig} config - Layout of the project.
     * @param {GlobalCLIOptions} options - Parsed Commander options.
     * @returns {Compilation} The content to write
     * keyed by absolute path (the compiled files first, then the extra files: an extra file wins a clash),
     * the directories the compilation asked for and the intent facts of each file, in order.
     */
    private compileAll(files: File[], config: CompilerConfig, options: GlobalCLIOptions): Compilation {
        const outputs = new Map<string, string>();
        const extraFiles = new Map<string, string>();
        const extraDirectories = new Set<string>();
        const intentFacts: IntentFacts[] = [];

        for (const file of files) {
            const { target, compiled } = this.compileFile(file, config, options);

            intentFacts.push(compiled.intentFacts);

            outputs.set(target, compiled.output);
            compiled.extraFiles.forEach((content, absolutePath) => extraFiles.set(absolutePath, content));
            compiled.extraDirectories.forEach(directory => extraDirectories.add(directory));
        }

        extraFiles.forEach((content, absolutePath) => outputs.set(absolutePath, content));

        return { outputs, extraDirectories, intentFacts };
    }

    /**
     * Compiles a single .chord source file into Javascript, without writing it. A compiler error
     * leaves the method tagged with the file it belongs to.
     *
     * @private
     * @param {File} file - The .chord file.
     * @param {CompilerConfig} config - Layout of the project the file belongs to.
     * @param {GlobalCLIOptions} options - CLI flags for debugging and output control.
     * @returns {CompiledFile} Where the output belongs and what the
     * compilation produced, including the extra files and directories (shared runtime modules,
     * project-level config files, ...) any phase determined it needs — see `CompilationContext.extraFiles`.
     */
    private compileFile(file: File, config: CompilerConfig, options: GlobalCLIOptions): CompiledFile {
        const relativeFile = file.relativeTo(config.projectRoot.absolutePath);
        this.log(options, `Compilando: ${relativeFile}`);

        const targetDir = this.targetDirOf(file, config, options);

        try {
            const compiled = new FileCompiler(options).compile(file, config, targetDir);
            return { target: path.join(targetDir, `${file.baseName}.js`), compiled };
        } catch (error) {
            throw BaseChordError.attachFile(error, file);
        }
    }

    /**
     * Where the output of a file goes: `--out-dir`, or its place under `src/` mirrored under `dist/`.
     * @private
     */
    private targetDirOf(file: File, config: CompilerConfig, options: GlobalCLIOptions): string {
        if (options.outDir) return path.resolve(options.outDir);

        const relativePath = path.relative(config.projectRoot.resolve(FileSystem.SOURCE_DIR), file.absolutePath);
        return path.join(config.distDir, path.dirname(relativePath));
    }

    /**
     * Writes out everything the compilation produced: the compiled files and whatever extra files any
     * phase determined the project needs (see `CompilationContext.extraFiles`) — shared runtime
     * modules, project-level config files, anything. Purely generic: writes absolute path/content pairs
     * without knowing what any of them are for. The files are formatted and written concurrently.
     *
     * @private
     * @param {Map<string, string>} files - Content keyed by absolute output path.
     * @returns {Promise<void>}
     */
    private async writeOutputs(files: Map<string, string>): Promise<void> {
        const directories = new Set<string>();

        for (const absolutePath of files.keys()) directories.add(path.dirname(absolutePath));

        directories.forEach(directory => Directory.create(directory));

        const written = await Promise.all([...files].map(([absolutePath, content]) => Prettifier.savePrettified(absolutePath, content)));

        written.forEach(file => this.emitted.add(file.absolutePath));
    }

    /**
     * Deletes files left in `dist/` by a previous compile whose `.chord` source has since been
     * removed. Runs only after every file compiled successfully, so a
     * failed compile never deletes anything, and only for a full project compile writing to the
     * default `dist/`: a standalone script or a custom `--out-dir` doesn't know the complete set
     * of files that belong there.
     *
     * @private
     * @param {CompilerConfig} config - Layout of the project.
     * @param {GlobalCLIOptions} options - CLI flags; `outDir` disables cleanup.
     */
    private removeStaleOutputs(config: CompilerConfig, options: GlobalCLIOptions): void {
        if (options.outDir) return;
        if (!FileSystem.isProjectCompile(config.input)) return;

        const { projectRoot, distDir } = config;
        const removed = Directory.tryOf(distDir)?.removeFilesExcept('.js', this.emitted) ?? [];

        removed.forEach(file => this.log(options, `Eliminado (sin fuente): ${path.relative(projectRoot.absolutePath, file)}`));
    }

    /**
     * Triggers the execution of the output bundle via Runner.
     * @private
     */
    private async executeTarget(config: CompilerConfig, options: GlobalCLIOptions): Promise<void> {
        const { input, distDir, projectRoot } = config;
        const runTarget = input instanceof Directory
            ? path.join(distDir, 'index.js')
            : path.join(this.targetDirOf(input, config, options), `${input.baseName}.js`);

        await new RunCommand().execute(runTarget, { projectRoot });
    }

    /**
     * Keeps the warnings of the compile for the `--json` document, or prints them on stderr
     * (`AVISO [src/eventos/mensaje.chord:1:1] ...`), so they are seen before the bot runs.
     *
     * @private
     * @param {DisChordError[]} warnings - The warnings.
     * @param {CompilerConfig} config - Layout of the project, the paths are written from.
     * @param {GlobalCLIOptions} options - Active CLI options.
     */
    private warn(warnings: DisChordError[], config: CompilerConfig, options: GlobalCLIOptions): void {
        this.warnings = warnings;

        if (options.json) return;

        warnings.forEach(({ file, location, message }) => {
            console.error(`AVISO [${file?.relativeTo(config.projectRoot.absolutePath) ?? ''}:${location?.line}:${location?.column}] ${message}`);
        });
    }

    /**
     * Prints a progress message unless the output is machine-readable (`--json`).
     *
     * @private
     * @param {GlobalCLIOptions} options - Active CLI options.
     * @param {string} message - Message to print.
     */
    private log(options: GlobalCLIOptions, message: string): void {
        if (!options.json) console.log(message);
    }
}
