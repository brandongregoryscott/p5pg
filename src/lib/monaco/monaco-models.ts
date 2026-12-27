import type * as Monaco from "monaco-editor";
import { last } from "lodash-es";
import type { FileLanguage } from "@/lib/types";

type EditorFile = {
    content: string;
    language: FileLanguage;
    name: string;
};

const PROJECT_ROOT = "file:///src/";

/** Models are global and outlive the editor that shows them. */
class MonacoModels {
    static disposeAll(monaco: typeof Monaco): void {
        this.sync(monaco, []);
    }

    static find(
        monaco: typeof Monaco,
        fileName: string
    ): Monaco.editor.ITextModel | null {
        return monaco.editor.getModel(this.#getUri(monaco, fileName));
    }

    static getFileName(uri: Monaco.Uri): string {
        return last(uri.path.split("/")) ?? "";
    }

    static getPath(fileName: string): string {
        return `${PROJECT_ROOT}${fileName}`;
    }

    static sync(monaco: typeof Monaco, files: EditorFile[]): void {
        for (const file of files) {
            const model = this.find(monaco, file.name);

            if (model == null) {
                monaco.editor.createModel(
                    file.content,
                    file.language,
                    this.#getUri(monaco, file.name)
                );
            } else if (model.getValue() !== file.content) {
                model.setValue(file.content);
            }
        }

        const names = new Set(files.map((file) => file.name));

        for (const model of monaco.editor.getModels()) {
            if (
                this.#isSketchFile(model.uri) &&
                !names.has(this.getFileName(model.uri))
            ) {
                model.dispose();
            }
        }
    }

    /** Unlike `Uri.parse`, this keeps a `#` or `?` as part of the name. */
    static #getUri(monaco: typeof Monaco, fileName: string): Monaco.Uri {
        return monaco.Uri.file(`/src/${fileName}`);
    }

    /** Monaco also makes models for the p5 declarations when they are opened. */
    static #isSketchFile(uri: Monaco.Uri): boolean {
        const path = uri.toString();

        return path.startsWith(PROJECT_ROOT) && !path.endsWith(".d.ts");
    }
}

export type { EditorFile };
export { MonacoModels };
