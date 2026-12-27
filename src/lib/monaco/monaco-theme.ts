import type * as Monaco from "monaco-editor";
import type { ColorMode } from "@/stores/color-mode-store";

type ThemePalette = {
    accent: string;
    background: string;
    comment: string;
    foreground: string;
    gutter: string;
    number: string;
    string: string;
    widget: string;
};

const PALETTES: Record<ColorMode, ThemePalette> = {
    dark: {
        accent: "94a2ff",
        background: "0f1015",
        comment: "8d91a2",
        foreground: "eceef6",
        gutter: "686c7c",
        number: "ff9bcb",
        string: "f0b487",
        widget: "15161d",
    },
    light: {
        accent: "1a35ff",
        background: "ffffff",
        comment: "6a6d7b",
        foreground: "0c0d12",
        gutter: "858896",
        number: "b0156b",
        string: "8b3d00",
        widget: "ffffff",
    },
};

class MonacoTheme {
    static readonly fontFamily = "Spline Sans Mono Variable";

    static define(monaco: typeof Monaco): void {
        monaco.editor.defineTheme(this.getName("light"), this.#build("light"));
        monaco.editor.defineTheme(this.getName("dark"), this.#build("dark"));
    }

    static getName(mode: ColorMode): string {
        return `p5pg-${mode}`;
    }

    static #build(mode: ColorMode): Monaco.editor.IStandaloneThemeData {
        const palette = PALETTES[mode];

        return {
            base: mode === "dark" ? "vs-dark" : "vs",
            colors: {
                "editor.background": `#${palette.background}`,
                "editor.foreground": `#${palette.foreground}`,
                "editor.lineHighlightBackground": `#${palette.accent}12`,
                "editor.lineHighlightBorder": "#00000000",
                "editor.selectionBackground": `#${palette.accent}40`,
                "editorCursor.foreground": `#${palette.accent}`,
                "editorLineNumber.activeForeground": `#${palette.foreground}`,
                "editorLineNumber.foreground": `#${palette.gutter}`,
                "editorWidget.background": `#${palette.widget}`,
            },
            inherit: true,
            rules: [
                { foreground: palette.foreground, token: "" },
                { foreground: palette.comment, token: "comment" },
                { foreground: palette.accent, token: "keyword" },
                { foreground: palette.number, token: "number" },
                { foreground: palette.string, token: "string" },
                { foreground: palette.accent, token: "type" },
            ],
        };
    }
}

export { MonacoTheme };
