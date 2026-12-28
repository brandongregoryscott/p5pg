type ShortcutKey = "." | "'" | "b" | "enter" | "j" | "p" | "s";

type ModifierState = {
    ctrlKey: boolean;
    metaKey: boolean;
};

class Shortcuts {
    static readonly isMac =
        typeof navigator !== "undefined" && /Mac|iP/.test(navigator.platform);

    static readonly keys: ShortcutKey[] = [
        "'",
        ".",
        "b",
        "enter",
        "j",
        "p",
        "s",
    ];

    static getArrowStep(key: string): number {
        if (key === "ArrowDown") {
            return 1;
        }

        return key === "ArrowUp" ? -1 : 0;
    }

    static getLabel(key: ShortcutKey): string {
        const symbol = key === "enter" ? "↵" : key.toUpperCase();

        return this.isMac ? `⌘${symbol}` : `Ctrl ${symbol}`;
    }

    static hasModifier(event: ModifierState): boolean {
        return this.isMac ? event.metaKey : event.ctrlKey;
    }

    static isKey(key: string): key is ShortcutKey {
        return this.keys.some((shortcut) => shortcut === key);
    }
}

export type { ShortcutKey };
export { Shortcuts };
