import type * as TS from "typescript";
import { compact, first, isEmpty, isError, noop, once } from "lodash-es";
import type { SketchError } from "@/lib/sketch/sketch-errors";
import type { VirtualFiles } from "@/lib/sketch/type-libraries";

type TypeCheckInput = {
    content: string;
    name: string;
};

type TranspileOutput = {
    code: string;
    error?: SketchError;
    moduleFunctions?: string[];
};

class TypeCheck {
    static readonly #loadCompiler = once(() => import("typescript"));

    // Several MB of declarations that only a full check needs.
    static readonly #loadLibraries = once(async () => {
        const { TypeLibraries } = await import("@/lib/sketch/type-libraries");

        return {
            p5: TypeLibraries.getP5(),
            standard: TypeLibraries.getStandard(),
        };
    });

    static async checkFiles(files: TypeCheckInput[]): Promise<SketchError[]> {
        const checkedNames = files
            .map((file) => file.name)
            .filter((name) => name.endsWith(".ts"));

        if (isEmpty(checkedNames)) {
            return [];
        }

        const compiler = await this.#loadCompiler();
        const libraries = await this.#loadLibraries();
        const virtualFiles: VirtualFiles = new Map([
            ...libraries.standard,
            ...libraries.p5,
            // JavaScript files are included so that imports of them resolve,
            // but they aren't roots, so they aren't checked themselves.
            ...files.map((file) => [file.name, file.content] as const),
        ]);

        const program = compiler.createProgram({
            host: this.#createHost(compiler, virtualFiles),
            options: {
                allowImportingTsExtensions: true,
                allowJs: true,
                lib: [],
                module: compiler.ModuleKind.ESNext,
                moduleResolution: compiler.ModuleResolutionKind.Bundler,
                noEmit: true,
                noLib: true,
                paths: { p5: ["./p5.d.ts"] },
                strict: true,
                target: compiler.ScriptTarget.ES2015,
            },
            rootNames: [
                ...libraries.standard.keys(),
                "global.d.ts",
                ...checkedNames,
            ],
        });

        return compiler.getPreEmitDiagnostics(program).flatMap((diagnostic) => {
            const { file } = diagnostic;

            if (
                file == null ||
                diagnostic.start == null ||
                file.fileName.endsWith(".d.ts")
            ) {
                return [];
            }

            return [this.#toError(compiler, diagnostic, file.fileName)];
        });
    }

    static async transpileFile(
        code: string,
        fileName: string
    ): Promise<TranspileOutput> {
        const compiler = await this.#loadCompiler();

        try {
            const { diagnostics, outputText } = compiler.transpileModule(code, {
                compilerOptions: {
                    module: compiler.ModuleKind.CommonJS,
                    noEmit: true,
                    strict: true,
                    target: compiler.ScriptTarget.ES2015,
                },
                fileName,
                reportDiagnostics: true,
            });
            const diagnostic = first(diagnostics);

            if (diagnostic != null) {
                return {
                    code: outputText,
                    error: this.#toError(compiler, diagnostic, fileName),
                };
            }

            return {
                code: outputText,
                moduleFunctions: this.#getModuleFunctions(
                    compiler,
                    code,
                    fileName
                ),
            };
        } catch (error: unknown) {
            return {
                code,
                error: {
                    column: 1,
                    fileName,
                    line: 1,
                    message: isError(error) ? error.message : String(error),
                },
            };
        }
    }

    static #createHost(
        compiler: typeof TS,
        virtualFiles: VirtualFiles
    ): TS.CompilerHost {
        const readFile = (fileName: string) =>
            this.#resolveFile(virtualFiles, fileName);

        return {
            fileExists: (fileName) => readFile(fileName) != null,
            getCanonicalFileName: (fileName) => fileName,
            getCurrentDirectory: () => "/",
            getDefaultLibFileName: () => "lib.es5.d.ts",
            getDefaultLibLocation: () => "/",
            getNewLine: () => "\n",
            getSourceFile: (fileName, languageVersion) => {
                const text = readFile(fileName);

                return text != null
                    ? compiler.createSourceFile(
                          fileName,
                          text,
                          languageVersion,
                          true
                      )
                    : undefined;
            },
            readFile,
            useCaseSensitiveFileNames: () => false,
            writeFile: noop,
        };
    }

    /** Top-level function names, or undefined when the file isn't a module. */
    static #getModuleFunctions(
        compiler: typeof TS,
        code: string,
        fileName: string
    ): string[] | undefined {
        const source = compiler.createSourceFile(
            fileName,
            code,
            compiler.ScriptTarget.ES2015
        );

        if (!compiler.isExternalModule(source)) {
            return undefined;
        }

        return compact(
            source.statements.map((statement) =>
                compiler.isFunctionDeclaration(statement) &&
                statement.body != null
                    ? statement.name?.text
                    : undefined
            )
        );
    }

    /** Compilers ask for imports without an extension or with a p5/ prefix. */
    static #resolveFile(
        virtualFiles: VirtualFiles,
        fileName: string
    ): string | undefined {
        const path = fileName.replace(/^\//, "");
        const name = [path, path.replace(/^p5\//, "")]
            .flatMap((base) => [base, `${base}.d.ts`, `${base}.ts`])
            .find((candidate) => virtualFiles.has(candidate));

        return name != null ? virtualFiles.get(name) : undefined;
    }

    static #toError(
        compiler: typeof TS,
        diagnostic: TS.Diagnostic,
        fileName: string
    ): SketchError {
        const position = diagnostic.file?.getLineAndCharacterOfPosition(
            diagnostic.start ?? 0
        );

        return {
            column: (position?.character ?? 0) + 1,
            fileName,
            line: (position?.line ?? 0) + 1,
            message: compiler.flattenDiagnosticMessageText(
                diagnostic.messageText,
                "\n"
            ),
        };
    }
}

export { TypeCheck };
