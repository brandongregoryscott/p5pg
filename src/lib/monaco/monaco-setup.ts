// Must be imported before any monaco-editor code runs.

import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import TsWorker from "monaco-editor/language/typescript/ts.worker?worker";

(self as unknown as Record<string, unknown>).MonacoEnvironment = {
    getWorker(_workerId: string, label: string): Worker {
        if (label === "typescript" || label === "javascript") {
            return new TsWorker();
        }

        return new EditorWorker();
    },
};
