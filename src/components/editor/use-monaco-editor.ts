import type { Ref, RefObject } from "react";
import { useEffect, useImperativeHandle, useRef } from "react";
import type { EditorFile } from "@/lib/monaco/monaco-models";
import type { ErrorLocation } from "@/lib/sketch/sketch-errors";
import type { ColorMode } from "@/stores/color-mode-store";
import { MonacoLoader } from "@/lib/monaco/monaco-loader";
import { SketchEditor } from "@/lib/monaco/sketch-editor";

type EditorHandle = {
    /** Shows and focuses a file, even one that is already active. */
    openFile: (fileName: string) => void;
    reveal: (location: ErrorLocation) => void;
};

type UseMonacoEditorOptions = {
    activeFileName: null | string;
    colorMode: ColorMode;
    containerRef: RefObject<HTMLDivElement | null>;
    files: EditorFile[];
    onActiveFileChange: (fileName: string) => void;
    onContentChange: (fileName: string, content: string) => void;
    ref?: Ref<EditorHandle>;
};

function useMonacoEditor(options: UseMonacoEditorOptions): void {
    const { activeFileName, colorMode, containerRef, files, ref } = options;
    const editorRef = useRef<null | SketchEditor>(null);
    // Monaco loads later and keeps its listeners, so both read from here.
    const optionsRef = useRef(options);

    useEffect(() => {
        optionsRef.current = options;
    });

    useEffect(() => {
        const container = containerRef.current;

        if (container == null) {
            return;
        }

        let isDisposed = false;

        void MonacoLoader.load().then((monaco) => {
            if (isDisposed) {
                return;
            }

            const { current } = optionsRef;

            editorRef.current = new SketchEditor(monaco, {
                activeFileName: current.activeFileName,
                colorMode: current.colorMode,
                container,
                files: current.files,
                onActiveFileChange: (fileName) =>
                    optionsRef.current.onActiveFileChange(fileName),
                onContentChange: (fileName, content) =>
                    optionsRef.current.onContentChange(fileName, content),
            });
        });

        return () => {
            isDisposed = true;
            editorRef.current?.dispose();
            editorRef.current = null;
        };
    }, [containerRef]);

    useEffect(() => {
        editorRef.current?.setFiles(files);
    }, [files]);

    useEffect(() => {
        // The editor may have changed files by itself already.
        if (
            activeFileName != null &&
            editorRef.current?.activeFileName !== activeFileName
        ) {
            editorRef.current?.openFile(activeFileName);
        }
    }, [activeFileName]);

    useEffect(() => {
        editorRef.current?.setColorMode(colorMode);
    }, [colorMode]);

    useImperativeHandle(
        ref,
        () => ({
            openFile: (fileName) => editorRef.current?.openFile(fileName),
            reveal: (location) => editorRef.current?.reveal(location),
        }),
        []
    );
}

export type { EditorHandle };
export { useMonacoEditor };
