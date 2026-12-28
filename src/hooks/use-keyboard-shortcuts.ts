import { useCallback, useEffect, useRef } from "react";
import type { ShortcutKey } from "@/lib/shortcuts";
import { Shortcuts } from "@/lib/shortcuts";

type ShortcutHandlers = Partial<Record<"escape" | ShortcutKey, () => void>>;

// How long Monaco waits for the second key of a chord.
const CHORD_TIMEOUT_MS = 5000;

const MODIFIER_KEYS = new Set(["alt", "control", "meta", "shift"]);

function isInEditor(event: KeyboardEvent): boolean {
    return (
        event.target instanceof Element &&
        event.target.closest(".monaco-editor") != null
    );
}

function isOverlayOpen(): boolean {
    return (
        document.querySelector(
            '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]'
        ) != null
    );
}

/** Returns a function that runs a shortcut forwarded from the sandbox iframe. */
function useKeyboardShortcuts(
    handlers: ShortcutHandlers
): (key: string) => boolean {
    const handlersRef = useRef(handlers);

    useEffect(() => {
        handlersRef.current = handlers;
    });

    const runShortcut = useCallback((key: string): boolean => {
        if (!(key === "escape" || Shortcuts.isKey(key)) || isOverlayOpen()) {
            return false;
        }

        const handler = handlersRef.current[key];

        handler?.();

        return handler != null;
    }, []);

    useEffect(() => {
        let chordStartedAt: null | number = null;

        const handleKeyDown = (event: KeyboardEvent) => {
            const key = event.key.toLowerCase();
            const hasModifier = Shortcuts.hasModifier(event);

            if (MODIFIER_KEYS.has(key)) {
                return;
            }

            // Monaco has many chords that start with Cmd+K, and some end in a
            // key the app uses, like Cmd+K Cmd+J. Those belong to Monaco.
            const isChordEnd =
                chordStartedAt != null &&
                event.timeStamp - chordStartedAt < CHORD_TIMEOUT_MS &&
                isInEditor(event);

            chordStartedAt = null;

            if (isChordEnd) {
                return;
            }

            if (
                key === "k" &&
                hasModifier &&
                !event.shiftKey &&
                !event.altKey &&
                isInEditor(event)
            ) {
                chordStartedAt = event.timeStamp;

                return;
            }

            if (key === "escape") {
                runShortcut(key);
            } else if (hasModifier && !event.shiftKey && runShortcut(key)) {
                event.preventDefault();
                event.stopPropagation();
            }
        };

        // Capture phase, so Monaco's own bindings for these keys don't win.
        window.addEventListener("keydown", handleKeyDown, true);

        return () => window.removeEventListener("keydown", handleKeyDown, true);
    }, [runShortcut]);

    return runShortcut;
}

export { useKeyboardShortcuts };
