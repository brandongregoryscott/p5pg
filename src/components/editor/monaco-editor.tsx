import type { Ref } from "react";
import { Box } from "@chakra-ui/react";
import { useRef } from "react";
import type { EditorHandle } from "@/components/editor/use-monaco-editor";
import type { EditorFile } from "@/lib/monaco/monaco-models";
import { useMonacoEditor } from "@/components/editor/use-monaco-editor";
import { useColorModeStore } from "@/stores/color-mode-store";

type MonacoEditorProps = {
    activeFileName: null | string;
    files: EditorFile[];
    onActiveFileChange: (fileName: string) => void;
    onChange: (fileName: string, content: string) => void;
    ref?: Ref<EditorHandle>;
};

function MonacoEditor(props: MonacoEditorProps) {
    const { onChange, ...options } = props;
    const containerRef = useRef<HTMLDivElement>(null);
    const colorMode = useColorModeStore((state) => state.colorMode);

    useMonacoEditor({
        ...options,
        colorMode,
        containerRef,
        onContentChange: onChange,
    });

    return <Box h="100%" ref={containerRef} w="100%" />;
}

export { MonacoEditor };
