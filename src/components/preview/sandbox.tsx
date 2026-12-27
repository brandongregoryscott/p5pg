import type { Ref } from "react";
import { isEmpty, throttle } from "lodash-es";
import { useCallback, useEffect, useImperativeHandle, useRef } from "react";
import type {
    SandboxFrameMessage,
    SandboxMessage,
    SandboxPausedMessage,
} from "@/lib/sketch/sandbox-messages";
import type { ProjectFile } from "@/lib/types";
import type { ConsoleEntry } from "@/stores/ui-store";
import { Preview } from "@/lib/sketch/preview";
import { SketchFiles } from "@/lib/sketch/sketch-files";
import { useUIStore } from "@/stores/ui-store";

type SandboxHandle = {
    refreshPreview: () => Promise<void>;
};

type PointerPosition = {
    x: number;
    y: number;
};

type SandboxProps = {
    files: ProjectFile[];
    onFrame: (message: SandboxFrameMessage) => void;
    onPointer: (position: PointerPosition) => void;
    onShortcut: (key: string) => void;
    ref?: Ref<SandboxHandle>;
};

// p5 can warn thousands of times a second. Rendering each one as it arrives
// freezes the editor.
const CONSOLE_FLUSH_MS = 100;

const REFRESH_DELAY_MS = 500;

function Sandbox(props: SandboxProps) {
    const { files, ref } = props;
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const lastFingerprintRef = useRef("");
    const runIdRef = useRef(0);
    const urlRef = useRef("");
    const hasTypeErrorsRef = useRef(false);
    const listenersRef = useRef(props);
    const addConsoleMessages = useUIStore((state) => state.addConsoleMessages);
    const paused = useUIStore((state) => state.paused);
    const setPaused = useUIStore((state) => state.setPaused);
    const setPreviewError = useUIStore((state) => state.setPreviewError);
    const setPreviewStatus = useUIStore((state) => state.setPreviewStatus);

    useEffect(() => {
        listenersRef.current = props;
    });

    const refreshPreview = useCallback(async () => {
        const iframe = iframeRef.current;

        if (iframe == null) {
            return;
        }

        runIdRef.current += 1;

        const runId = runIdRef.current;

        lastFingerprintRef.current = SketchFiles.getFingerprint(files);

        const { transpiled, typeErrors } =
            await Preview.transpileWithCheck(files);

        // A newer run started while this one was type-checking.
        if (runId !== runIdRef.current) {
            return;
        }

        const hasErrors = !isEmpty(typeErrors);

        hasTypeErrorsRef.current = hasErrors;
        setPaused(false);
        addConsoleMessages(
            typeErrors.map((message) => ({ message, type: "error" }))
        );
        setPreviewError(hasErrors ? typeErrors.join("\n") : null);
        setPreviewStatus(hasErrors ? "error" : "running");

        URL.revokeObjectURL(urlRef.current);
        urlRef.current = Preview.createUrl({ files, transpiled });
        // Assigning src would add a browser history entry on every edit.
        iframe.contentWindow?.location.replace(urlRef.current);
    }, [
        addConsoleMessages,
        files,
        setPaused,
        setPreviewError,
        setPreviewStatus,
    ]);

    useImperativeHandle(ref, () => ({ refreshPreview }), [refreshPreview]);

    useEffect(() => {
        if (SketchFiles.getFingerprint(files) === lastFingerprintRef.current) {
            return;
        }

        const isFirstRun = isEmpty(lastFingerprintRef.current);

        if (isFirstRun) {
            void refreshPreview();

            return;
        }

        const timer = setTimeout(() => {
            void refreshPreview();
        }, REFRESH_DELAY_MS);

        return () => clearTimeout(timer);
    }, [files, refreshPreview]);

    useEffect(() => {
        const message: SandboxPausedMessage = { paused, type: "paused" };

        // The frame is a blob: URL with an opaque origin, so there is no
        // origin to name here.
        iframeRef.current?.contentWindow?.postMessage(message, "*");
    }, [paused]);

    useEffect(() => {
        let pending: ConsoleEntry[] = [];
        const flushConsole = throttle(() => {
            addConsoleMessages(pending);
            pending = [];
        }, CONSOLE_FLUSH_MS);

        const queueConsole = (entry: ConsoleEntry) => {
            pending.push(entry);
            flushConsole();
        };

        const handleMessage = (event: MessageEvent) => {
            if (event.source !== iframeRef.current?.contentWindow) {
                return;
            }

            const data = event.data as SandboxMessage;

            if (data.type === "error") {
                // A type error usually causes the runtime one and says where
                // it is, so it stays on screen.
                if (!hasTypeErrorsRef.current) {
                    setPreviewError(data.message);
                    setPreviewStatus("error");
                }

                queueConsole({ message: data.message, type: "error" });
            } else if (data.type === "log" || data.type === "warn") {
                queueConsole({ message: data.message, type: data.type });
            } else if (data.type === "frame") {
                listenersRef.current.onFrame(data);
            } else if (data.type === "pointer") {
                listenersRef.current.onPointer({ x: data.x, y: data.y });
            } else if (data.type === "shortcut") {
                listenersRef.current.onShortcut(data.key);
            }
        };

        window.addEventListener("message", handleMessage);

        return () => {
            window.removeEventListener("message", handleMessage);
            flushConsole.cancel();
        };
    }, [addConsoleMessages, setPreviewError, setPreviewStatus]);

    return (
        <iframe
            ref={iframeRef}
            sandbox="allow-scripts"
            style={{
                border: "none",
                // Without this, a dark page paints the light-mode document's
                // transparent areas white.
                colorScheme: "light",
                display: "block",
                height: "100%",
                width: "100%",
            }}
            title="p5.js preview"
        />
    );
}

export type { PointerPosition, SandboxHandle };
export { Sandbox };
