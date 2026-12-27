import type * as Monaco from "monaco-editor";
import { once } from "lodash-es";
import { MonacoFormatter } from "@/lib/monaco/monaco-formatter";
import { MonacoModels } from "@/lib/monaco/monaco-models";
import { MonacoTheme } from "@/lib/monaco/monaco-theme";
import { P5Types } from "@/lib/p5/p5-types";

class MonacoLoader {
    /** Runs once, because Monaco would keep every repeated registration. */
    static readonly load = once(async (): Promise<typeof Monaco> => {
        // Sets a global that Monaco reads when it loads.
        await import("@/lib/monaco/monaco-setup");

        const monaco = await import("monaco-editor");

        MonacoTheme.define(monaco);
        MonacoFormatter.register(monaco);
        this.#configureLanguages(monaco);

        return monaco;
    });

    static #configureLanguages(monaco: typeof Monaco): void {
        const { javascriptDefaults, typescriptDefaults } = monaco.typescript;
        const compilerOptions: Monaco.typescript.CompilerOptions = {
            allowImportingTsExtensions: true,
            esModuleInterop: true,
            module: monaco.typescript.ModuleKind.ESNext,
            moduleResolution: monaco.typescript.ModuleResolutionKind.NodeJs,
            noEmit: true,
            strict: true,
            target: monaco.typescript.ScriptTarget.ESNext,
        };

        typescriptDefaults.setCompilerOptions(compilerOptions);
        javascriptDefaults.setCompilerOptions({
            ...compilerOptions,
            allowJs: true,
            checkJs: false,
        });

        for (const defaults of [typescriptDefaults, javascriptDefaults]) {
            // Lets files import each other before each has been opened.
            defaults.setEagerModelSync(true);
            defaults.setModeConfiguration({
                codeActions: true,
                completionItems: true,
                definitions: true,
                diagnostics: true,
                documentHighlights: true,
                // Off so that TypeScript's formatter doesn't compete with ours.
                documentRangeFormattingEdits: false,
                documentSymbols: true,
                hovers: true,
                inlayHints: true,
                onTypeFormattingEdits: false,
                references: true,
                rename: true,
                signatureHelp: true,
            });
            defaults.addExtraLib(
                P5Types.globals,
                MonacoModels.getPath("p5.globals.d.ts")
            );
            // The globals refer to their types through import("p5").
            defaults.addExtraLib(
                P5Types.getAmbientModule(),
                MonacoModels.getPath("p5.module.d.ts")
            );
        }
    }
}

export { MonacoLoader };
