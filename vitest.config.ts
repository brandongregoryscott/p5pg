import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vitest/config";

const config = defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    test: {
        environment: "jsdom",
        exclude: ["e2e/**", "node_modules/**"],
        globals: true,
        // jest-dom deep-imports "lodash/isEqualWith" without an extension,
        // which Node's ESM resolver rejects — inline it so Vite resolves it
        server: {
            deps: {
                inline: ["@testing-library/jest-dom"],
            },
        },
        setupFiles: ["./src/test/setup.ts"],
    },
});

export { config as default };
