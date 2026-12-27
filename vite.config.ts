import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

const config = defineConfig({
    build: {
        sourcemap: true,
    },
    plugins: [
        tanstackRouter({
            autoCodeSplitting: true,
            generatedRouteTree: "./src/generated/route-tree.ts",
            routesDirectory: "./src/routes",
        }),
        react(),
    ],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    server: {
        headers: {
            "Cross-Origin-Embedder-Policy": "require-corp",
            "Cross-Origin-Opener-Policy": "same-origin",
        },
    },
});

export { config as default };
