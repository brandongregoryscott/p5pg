import { useCallback, useEffect, useRef } from "react";
import type { ShortcutKey } from "@/lib/shortcuts";
import { Shortcuts } from "@/lib/shortcuts";

type ShortcutHandlers = Partial<Record<"escape" | ShortcutKey, () => void>>;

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
        const handleKeyDown = (event: KeyboardEvent) => {
            const key = event.key.toLowerCase();
            const hasModifier = Shortcuts.hasModifier(event);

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
