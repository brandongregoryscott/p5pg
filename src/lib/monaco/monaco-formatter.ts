import type * as Monaco from "monaco-editor";
import type { Options } from "prettier";
import * as babel from "prettier/plugins/babel";
import * as estree from "prettier/plugins/estree";
import * as typescript from "prettier/plugins/typescript";
import * as prettier from "prettier/standalone";
import type { FileLanguage } from "@/lib/types";

// Mirrors .prettierrc.json — keep these in sync.
const BASE_OPTIONS: Options = {
    arrowParens: "always",
    bracketSameLine: true,
    bracketSpacing: true,
    jsxSingleQuote: false,
    plugins: [babel, estree, typescript],
    singleQuote: false,
    tabWidth: 4,
    trailingComma: "es5",
    useTabs: false,
};

const LANGUAGES: FileLanguage[] = ["javascript", "typescript"];

class MonacoFormatter {
    static register(monaco: typeof Monaco): void {
        for (const language of LANGUAGES) {
            const getEdits = (model: Monaco.editor.ITextModel) =>
                this.#getEdits(model, language);

            monaco.languages.registerDocumentFormattingEditProvider(language, {
                provideDocumentFormattingEdits: getEdits,
            });

            // Prettier can't format part of a file, so a range formats it all.
            monaco.languages.registerDocumentRangeFormattingEditProvider(
                language,
                { provideDocumentRangeFormattingEdits: getEdits }
            );
        }
    }

    static async #getEdits(
        model: Monaco.editor.ITextModel,
        language: FileLanguage
    ): Promise<Monaco.languages.TextEdit[]> {
        try {
            const text = await prettier.format(model.getValue(), {
                ...BASE_OPTIONS,
                parser: language === "typescript" ? "typescript" : "babel",
            });

            return [{ range: model.getFullModelRange(), text }];
        } catch {
            // Code that doesn't parse yet is left as it is.
            return [];
        }
    }
}

export { MonacoFormatter };
