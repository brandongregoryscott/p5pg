import type * as Monaco from "monaco-editor";
import { isEmpty } from "lodash-es";
import type { EditorFile } from "@/lib/monaco/monaco-models";
import type { ErrorLocation } from "@/lib/sketch/sketch-errors";
import type { ColorMode } from "@/stores/color-mode-store";
import { MonacoModels } from "@/lib/monaco/monaco-models";
import { MonacoTheme } from "@/lib/monaco/monaco-theme";

type SketchEditorOptions = {
    activeFileName: null | string;
    colorMode: ColorMode;
    container: HTMLElement;
    files: EditorFile[];
    onActiveFileChange: (fileName: string) => void;
    onContentChange: (fileName: string, content: string) => void;
};

class SketchEditor {
    #editor: Monaco.editor.IStandaloneCodeEditor;

    #isLoadingFiles = false;

    #monaco: typeof Monaco;

    #opener: Monaco.IDisposable;

    #viewStates = new Map<string, Monaco.editor.ICodeEditorViewState | null>();

    constructor(monaco: typeof Monaco, options: SketchEditorOptions) {
        const {
            activeFileName,
            colorMode,
            container,
            files,
            onActiveFileChange,
            onContentChange,
        } = options;

        MonacoModels.sync(monaco, files);

        this.#monaco = monaco;
        this.#editor = monaco.editor.create(container, {
            automaticLayout: true,
            bracketPairColorization: { enabled: true },
            fontFamily: `"${MonacoTheme.fontFamily}", monospace`,
            fontSize: 14,
            gotoLocation: {
                alternativeDefinitionCommand: "",
                multipleDefinitions: "goto",
            },
            lineNumbers: "on",
            minimap: { enabled: false },
            model:
                activeFileName != null
                    ? MonacoModels.find(monaco, activeFileName)
                    : null,
            renderWhitespace: "selection",
            scrollBeyondLastLine: false,
            suggest: { showWords: false },
            tabSize: 2,
            theme: MonacoTheme.getName(colorMode),
            wordWrap: "off",
        });

        // Monaco measures glyphs once, usually before the web font loads.
        void document.fonts
            .load(`14px "${MonacoTheme.fontFamily}"`)
            .then(() => monaco.editor.remeasureFonts());

        // The app uses Cmd+. for pause, so quick fixes move here.
        this.#editor.addCommand(
            monaco.KeyMod.Alt | monaco.KeyCode.Enter,
            () => {
                this.#editor.trigger("app", "editor.action.quickFix", null);
            }
        );

        this.#editor.onDidChangeModel(() => {
            const { activeFileName: fileName } = this;

            if (fileName != null) {
                onActiveFileChange(fileName);
            }
        });

        this.#editor.onDidChangeModelContent(() => {
            // Only edits are reported. Another version's files load before the
            // store switches to it, so they would be saved over the old one's.
            if (this.#isLoadingFiles) {
                return;
            }

            const { activeFileName: fileName } = this;

            if (fileName != null) {
                onContentChange(fileName, this.#editor.getValue());
            }
        });

        // A standalone editor won't open another file's model by itself.
        this.#opener = monaco.editor.registerEditorOpener({
            openCodeEditor: (_source, resource, target) => {
                const model = monaco.editor.getModel(resource);

                if (model == null) {
                    return false;
                }

                this.#showModel(model);

                if (target != null) {
                    this.#revealPosition(
                        "lineNumber" in target
                            ? target
                            : {
                                  column: target.startColumn,
                                  lineNumber: target.startLineNumber,
                              }
                    );
                }

                return true;
            },
        });
    }

    get activeFileName(): null | string {
        const uri = this.#editor.getModel()?.uri;
        const name = uri != null ? MonacoModels.getFileName(uri) : "";

        return isEmpty(name) ? null : name;
    }

    dispose(): void {
        this.#opener.dispose();
        this.#editor.dispose();
        MonacoModels.disposeAll(this.#monaco);
    }

    openFile(fileName: string): void {
        const model = MonacoModels.find(this.#monaco, fileName);

        if (model == null) {
            return;
        }

        this.#showModel(model);
        this.#editor.focus();
    }

    reveal(location: ErrorLocation): void {
        const model = MonacoModels.find(this.#monaco, location.fileName);

        if (model == null) {
            return;
        }

        this.#showModel(model);
        this.#revealPosition({
            column: location.column,
            lineNumber: location.line,
        });
    }

    setColorMode(colorMode: ColorMode): void {
        this.#monaco.editor.setTheme(MonacoTheme.getName(colorMode));
    }

    setFiles(files: EditorFile[]): void {
        this.#isLoadingFiles = true;

        try {
            MonacoModels.sync(this.#monaco, files);
        } finally {
            this.#isLoadingFiles = false;
        }
    }

    #revealPosition(position: Monaco.IPosition): void {
        this.#editor.setPosition(position);
        this.#editor.revealPositionInCenter(position);
        this.#editor.focus();
    }

    #showModel(model: Monaco.editor.ITextModel): void {
        const current = this.#editor.getModel();

        if (current === model) {
            return;
        }

        if (current != null) {
            this.#viewStates.set(
                current.uri.toString(),
                this.#editor.saveViewState()
            );
        }

        this.#editor.setModel(model);
        this.#editor.restoreViewState(
            this.#viewStates.get(model.uri.toString()) ?? null
        );
    }
}

export { SketchEditor };
