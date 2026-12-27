import { last, omit } from "lodash-es";
import { create } from "zustand";

type ConsoleEntry = {
    message: string;
    type: "error" | "log" | "warn";
};

type ConsoleMessage = {
    count: number;
    timestamp: number;
} & ConsoleEntry;

const MAX_CONSOLE_MESSAGES = 500;

function appendEntries(
    messages: ConsoleMessage[],
    entries: ConsoleEntry[]
): ConsoleMessage[] {
    const next = [...messages];
    const timestamp = Date.now();

    for (const entry of entries) {
        const latest = last(next);

        if (latest?.message === entry.message && latest.type === entry.type) {
            next[next.length - 1] = {
                ...latest,
                count: latest.count + 1,
                timestamp,
            };
        } else {
            next.push({ ...entry, count: 1, timestamp });
        }
    }

    return next.slice(-MAX_CONSOLE_MESSAGES);
}

type UIState = {
    canvasOnly: boolean;
    consoleMessages: ConsoleMessage[];
    consoleVisible: boolean;
    gridVisible: boolean;
    paused: boolean;
    previewError: null | string;
    previewStatus: "error" | "idle" | "running";
    saveStatus: "saved" | "saving";
};

type UIActions = {
    addConsoleMessages: (entries: ConsoleEntry[]) => void;
    clearConsole: () => void;
    reset: () => void;
    setPaused: (paused: boolean) => void;
    setPreviewError: (error: null | string) => void;
    setPreviewStatus: (status: UIState["previewStatus"]) => void;
    setSaveStatus: (status: UIState["saveStatus"]) => void;
    showCode: () => void;
    toggleCanvasOnly: () => void;
    toggleConsole: () => void;
    toggleGrid: () => void;
    togglePaused: () => void;
};

type UIStore = UIActions & UIState;

const initialUIState: UIState = {
    canvasOnly: false,
    consoleMessages: [],
    consoleVisible: false,
    gridVisible: false,
    paused: false,
    previewError: null,
    previewStatus: "idle",
    saveStatus: "saved",
};

const useUIStore = create<UIStore>((set) => ({
    ...initialUIState,

    addConsoleMessages: (entries) =>
        set((state) => ({
            consoleMessages: appendEntries(state.consoleMessages, entries),
        })),
    clearConsole: () => set({ consoleMessages: [] }),
    // The grid is a viewing preference, so it carries over between sketches.
    reset: () => set(omit(initialUIState, "gridVisible")),
    setPaused: (paused) => set({ paused }),
    setPreviewError: (error) => set({ previewError: error }),
    setPreviewStatus: (status) => set({ previewStatus: status }),
    setSaveStatus: (status) => set({ saveStatus: status }),
    showCode: () => set({ canvasOnly: false }),
    toggleCanvasOnly: () => set((state) => ({ canvasOnly: !state.canvasOnly })),
    // The console lives beside the code, so asking for it from the
    // canvas-only view has to bring the code back.
    toggleConsole: () =>
        set((state) =>
            state.canvasOnly
                ? { canvasOnly: false, consoleVisible: true }
                : { consoleVisible: !state.consoleVisible }
        ),
    toggleGrid: () => set((state) => ({ gridVisible: !state.gridVisible })),
    togglePaused: () => set((state) => ({ paused: !state.paused })),
}));

export type { ConsoleEntry };
export { useUIStore };
