type SandboxConsoleMessage = {
    message: string;
    timestamp: number;
    type: "error" | "log" | "warn";
};

type SandboxCanvas = {
    displayHeight: number;
    displayWidth: number;
    height: number;
    left: number;
    top: number;
    width: number;
};

type SandboxFrameMessage = {
    background: [red: number, green: number, blue: number];
    canvas: null | SandboxCanvas;
    /** Null when too little time has passed to measure. */
    fps: null | number;
    type: "frame";
};

type SandboxPointerMessage = {
    type: "pointer";
    x: number;
    y: number;
};

type SandboxShortcutMessage = {
    key: string;
    type: "shortcut";
};

/** Sent from the sandbox iframe to the page. */
type SandboxMessage =
    | SandboxConsoleMessage
    | SandboxFrameMessage
    | SandboxPointerMessage
    | SandboxShortcutMessage;

/** Sent from the page to the sandbox iframe. */
type SandboxPausedMessage = {
    paused: boolean;
    type: "paused";
};

export type {
    SandboxCanvas,
    SandboxFrameMessage,
    SandboxMessage,
    SandboxPausedMessage,
};
