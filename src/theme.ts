import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
    globalCss: {
        // Monaco places its tooltips by the window but renders them in the
        // editor, where the split pane cuts them off and squeezes them until
        // they wrap over the button they describe. Monaco's own styles are
        // unlayered, so only !important beats them from here.
        ".context-view:has(> .workbench-hover-container)": {
            position: "fixed !important",
        },
        body: { fontSize: "sm" },
        html: {
            "--focus-border": "colors.accent.solid",
            "--sash-hover-size": "3px",
            "--separator-border": "colors.border",
            colorPalette: "accent",
        },
    },
    theme: {
        semanticTokens: {
            colors: {
                accent: {
                    contrast: {
                        value: { _dark: "#0b0e2a", _light: "#ffffff" },
                    },
                    emphasized: {
                        value: { _dark: "#39427e", _light: "#c3caff" },
                    },
                    fg: { value: { _dark: "#94a2ff", _light: "#1a35ff" } },
                    focusRing: {
                        value: { _dark: "#94a2ff", _light: "#1a35ff" },
                    },
                    muted: { value: { _dark: "#262c57", _light: "#dde1ff" } },
                    solid: { value: { _dark: "#94a2ff", _light: "#1a35ff" } },
                    subtle: { value: { _dark: "#1a1e3c", _light: "#eef0ff" } },
                },
                bg: {
                    DEFAULT: { value: { _dark: "#0f1015", _light: "#ffffff" } },
                    emphasized: {
                        value: { _dark: "#2a2c38", _light: "#dfe0e6" },
                    },
                    error: { value: { _dark: "#33191d", _light: "#fbe6e6" } },
                    inverted: {
                        value: { _dark: "#eceef6", _light: "#0c0d12" },
                    },
                    muted: { value: { _dark: "#1e2029", _light: "#ececf0" } },
                    panel: { value: { _dark: "#15161d", _light: "#ffffff" } },
                    subtle: { value: { _dark: "#15161d", _light: "#f6f6f8" } },
                },
                border: {
                    DEFAULT: { value: { _dark: "#4b4e5c", _light: "#0c0d12" } },
                    muted: { value: { _dark: "#2a2c38", _light: "#d5d6dd" } },
                },
                fg: {
                    DEFAULT: { value: { _dark: "#eceef6", _light: "#0c0d12" } },
                    error: { value: { _dark: "#ff8585", _light: "#c21a1a" } },
                    inverted: {
                        value: { _dark: "#0f1015", _light: "#ffffff" },
                    },
                    muted: { value: { _dark: "#9b9fb0", _light: "#5b5e6b" } },
                    subtle: { value: { _dark: "#868a9b", _light: "#6f7280" } },
                    warning: { value: { _dark: "#e9bb62", _light: "#875500" } },
                },
            },
            radii: {
                l1: { value: "0" },
                l2: { value: "0" },
                l3: { value: "0" },
            },
        },
        tokens: {
            fonts: {
                body: { value: "'Archivo Variable', system-ui, sans-serif" },
                heading: { value: "'Archivo Variable', system-ui, sans-serif" },
                mono: { value: "'Spline Sans Mono Variable', monospace" },
            },
        },
    },
});

const system = createSystem(defaultConfig, config);

const FOCUS_VISIBLE = "&:is(:focus-visible, [data-focus-visible])";

const defaultFocusRing = defaultConfig.utilities?.focusVisibleRing;

// Chakra draws the "inside" ring outside the element, where flush neighbours
// cover it. Registered here because config merging can't replace a transform.
// Accent-filled elements set --inset-ring-color and --inset-ring-offset, as the
// default ring would blend into them.
system.utility.register("focusVisibleRing", {
    ...defaultFocusRing,
    transform: (value, args) => {
        const styles = defaultFocusRing?.transform?.(value, args);

        if (value !== "inside") {
            return styles;
        }

        return {
            ...styles,
            [FOCUS_VISIBLE]: {
                ...styles?.[FOCUS_VISIBLE],
                outlineColor:
                    "var(--inset-ring-color, var(--focus-ring-color))",
                outlineOffset: "var(--inset-ring-offset, -2px)",
                outlineWidth: "var(--focus-ring-width, 2px)",
            },
        };
    },
});

export { system };
