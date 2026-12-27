import { create } from "zustand";

type ColorMode = "dark" | "light";

type ColorModeStore = {
    colorMode: ColorMode;
    toggleColorMode: () => void;
};

const STORAGE_KEY = "p5pg-color-mode";

function getInitialMode(): ColorMode {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored === "dark" || stored === "light") {
        return stored;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}

function applyMode(mode: ColorMode): void {
    const root = document.documentElement;

    root.classList.remove("dark", "light");
    root.classList.add(mode);
    root.style.colorScheme = mode;
}

const useColorModeStore = create<ColorModeStore>((set, get) => {
    const colorMode = getInitialMode();

    applyMode(colorMode);

    return {
        colorMode,
        toggleColorMode: () => {
            const next = get().colorMode === "dark" ? "light" : "dark";

            localStorage.setItem(STORAGE_KEY, next);
            applyMode(next);
            set({ colorMode: next });
        },
    };
});

export type { ColorMode };
export { useColorModeStore };
