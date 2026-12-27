import { defineConfig, devices } from "@playwright/test";

const config = defineConfig({
    forbidOnly: process.env.CI != null,
    fullyParallel: true,
    projects: [
        {
            name: "chromium",
            use: { ...devices["Desktop Chrome"] },
        },
    ],
    reporter: "html",
    retries: process.env.CI != null ? 2 : 0,
    testDir: "./e2e",
    timeout: 30000,
    use: {
        baseURL: "http://localhost:5173",
        trace: "on-first-retry",
    },
    webServer: {
        command: "npm run dev",
        reuseExistingServer: process.env.CI == null,
        url: "http://localhost:5173",
    },
    workers: process.env.CI != null ? 1 : undefined,
});

export { config as default };
