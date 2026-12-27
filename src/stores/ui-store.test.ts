import { last, range } from "lodash-es";
import { beforeEach, describe, expect, it } from "vitest";
import { useUIStore } from "@/stores/ui-store";

describe("useUIStore", () => {
    beforeEach(() => {
        useUIStore.getState().reset();
    });

    describe("addConsoleMessages", () => {
        it("counts repeats instead of listing them", () => {
            const { addConsoleMessages } = useUIStore.getState();

            addConsoleMessages([
                { message: "a", type: "log" },
                { message: "a", type: "log" },
            ]);
            addConsoleMessages([
                { message: "a", type: "log" },
                { message: "a", type: "warn" },
            ]);
            expect(useUIStore.getState().consoleMessages).toMatchObject([
                { count: 3, message: "a", type: "log" },
                { count: 1, message: "a", type: "warn" },
            ]);
        });

        it("keeps only the latest 500", () => {
            useUIStore.getState().addConsoleMessages(
                range(600).map((index) => ({
                    message: String(index),
                    type: "log" as const,
                }))
            );

            const { consoleMessages } = useUIStore.getState();

            expect(consoleMessages).toHaveLength(500);
            expect(last(consoleMessages)?.message).toBe("599");
        });
    });

    describe("toggleConsole", () => {
        it("toggles the console beside the code", () => {
            useUIStore.getState().toggleConsole();
            expect(useUIStore.getState().consoleVisible).toBe(true);
            useUIStore.getState().toggleConsole();
            expect(useUIStore.getState().consoleVisible).toBe(false);
        });

        it("leaves canvas-only with the console open, even if it was already open", () => {
            useUIStore.setState({ canvasOnly: true, consoleVisible: true });
            useUIStore.getState().toggleConsole();
            expect(useUIStore.getState().canvasOnly).toBe(false);
            expect(useUIStore.getState().consoleVisible).toBe(true);
        });
    });

    describe("toggleGrid", () => {
        it("keeps the grid when moving to another sketch", () => {
            useUIStore.setState({ gridVisible: false });
            useUIStore.getState().toggleGrid();
            useUIStore.getState().reset();
            expect(useUIStore.getState().gridVisible).toBe(true);
        });
    });
});
