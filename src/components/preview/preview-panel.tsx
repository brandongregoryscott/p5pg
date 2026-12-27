import type { Ref } from "react";
import { Box, Text } from "@chakra-ui/react";
import { useState } from "react";
import type {
    PointerPosition,
    SandboxHandle,
} from "@/components/preview/sandbox";
import type { SandboxFrameMessage } from "@/lib/sketch/sandbox-messages";
import type { ProjectFile } from "@/lib/types";
import { CanvasGrid } from "@/components/preview/canvas-grid";
import { CanvasRulers } from "@/components/preview/canvas-rulers";
import { Sandbox } from "@/components/preview/sandbox";
import { useUIStore } from "@/stores/ui-store";

type PreviewPanelProps = {
    files: ProjectFile[];
    onShortcut: (key: string) => void;
    sandboxRef: Ref<SandboxHandle>;
};

const RULER_INSET = "34px 16px 16px 46px";

function PreviewPanel(props: PreviewPanelProps) {
    const { files, sandboxRef } = props;
    const canvasOnly = useUIStore((state) => state.canvasOnly);
    const gridVisible = useUIStore((state) => state.gridVisible);
    const paused = useUIStore((state) => state.paused);
    const [frame, setFrame] = useState<null | SandboxFrameMessage>(null);
    const [fps, setFps] = useState<null | number>(null);
    const [pointer, setPointer] = useState<PointerPosition>({ x: 0, y: 0 });

    const handlePointer = (position: PointerPosition) => setPointer(position);

    const handleFrame = (message: SandboxFrameMessage) => {
        setFrame(message);

        if (message.fps != null) {
            setFps(message.fps);
        }
    };

    const fpsLabel = fps != null ? `${fps} fps` : "";
    const canvas = frame?.canvas ?? null;
    const [red, green, blue] = frame?.background ?? [255, 255, 255];

    return (
        <Box
            display="flex"
            flex={1}
            flexDirection="column"
            minH={0}
            style={{
                background: canvasOnly
                    ? `rgb(${Number(red)} ${Number(green)} ${Number(blue)})`
                    : undefined,
            }}>
            {!canvasOnly && (
                <Box
                    alignItems="center"
                    borderBottomWidth="1px"
                    display="flex"
                    flexShrink={0}
                    h="42px"
                    justifyContent="space-between"
                    px={4}>
                    <Text fontFamily="mono" fontSize="13px" whiteSpace="pre">
                        {`x ${pointer.x}  y ${pointer.y}`}
                    </Text>
                    <Text color="fg.muted" fontVariantNumeric="tabular-nums">
                        {paused ? "Paused" : fpsLabel}
                    </Text>
                </Box>
            )}
            <Box flex={1} minH={0} position="relative">
                <Box inset={canvasOnly ? "0" : RULER_INSET} position="absolute">
                    <Sandbox
                        files={files}
                        onFrame={handleFrame}
                        onPointer={handlePointer}
                        onShortcut={props.onShortcut}
                        ref={sandboxRef}
                    />
                    {gridVisible && canvas != null && (
                        <CanvasGrid canvas={canvas} />
                    )}
                    {!canvasOnly && canvas != null && (
                        <CanvasRulers canvas={canvas} />
                    )}
                </Box>
            </Box>
        </Box>
    );
}

export { PreviewPanel };
