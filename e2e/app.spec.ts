import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import JSZip from "jszip";
import { readFile, writeFile } from "node:fs/promises";

const editor = (page: Page) => page.locator(".monaco-editor .view-lines");
const versions = (page: Page) => page.getByRole("region", { name: "Versions" });
const preview = (page: Page) =>
    page.frameLocator('iframe[title="p5.js preview"]');

async function openSketch(page: Page, name: string) {
    await page.goto("/projects");
    await page.getByRole("link", { name }).click();
    await expect(page.getByRole("heading", { name })).toBeVisible();
    await expect(editor(page)).toContainText("function");
    await expect(preview(page).locator("canvas")).toBeVisible();
}

async function replaceCode(page: Page, code: string) {
    await editor(page).click();
    // Desktop Chrome's user agent is Windows, whatever this runs on.
    await page.keyboard.press("Control+A");
    await page.keyboard.insertText(code);
}

test("creates a sketch, forks it with a note and edits the note", async ({
    page,
}) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/projects$/);
    await expect(
        page.getByRole("link", { name: "Noisy Waveform" })
    ).toBeVisible();

    await page.getByRole("button", { name: "New sketch" }).click();
    await page.getByRole("textbox", { name: "Name" }).fill("Test Sketch");
    await page.getByRole("button", { name: "Create sketch" }).click();
    await expect(page).toHaveURL(/\/projects\/[^/]+\/v1$/);
    await expect(preview(page).locator("canvas")).toBeVisible();

    await page.getByRole("button", { name: "Fork v1" }).click();
    await page
        .getByRole("textbox", { name: "What are you trying?" })
        .fill("slower");
    await page.getByRole("button", { name: "Create v2" }).click();
    await expect(page).toHaveURL(/\/v2$/);
    await expect(versions(page)).toContainText("slower");
    await expect(versions(page)).toContainText("from v1");

    await versions(page).getByRole("button", { name: "v2 slower" }).click();
    await page.getByRole("textbox", { name: "Note" }).fill("much slower");
    await page.getByRole("button", { name: "Save note" }).click();
    await expect(versions(page)).toContainText("much slower");

    await versions(page).getByRole("button", { name: /^v1/ }).click();
    await expect(page).toHaveURL(/\/v1$/);
});

test("loads the right code when moving between sketches", async ({ page }) => {
    await openSketch(page, "Noisy Waveform");
    await expect(editor(page)).toContainText("noisyWaveformSketch");

    await page.goBack();
    await page.getByRole("link", { name: "Grid pattern" }).click();
    await expect(editor(page)).toContainText("gridPatternSketch");
    await expect(editor(page)).not.toContainText("noisyWaveformSketch");
});

test("keeps each version's code when switching between them", async ({
    page,
}) => {
    await openSketch(page, "Noisy Waveform");
    await page.getByRole("button", { name: "Fork v1" }).click();
    await page.getByRole("button", { name: "Create v2" }).click();
    await expect(page).toHaveURL(/\/v2$/);
    await expect(preview(page).locator("canvas")).toBeVisible();
    await replaceCode(page, "function setup() {} // only in v2");
    await expect(editor(page)).toContainText("only in v2");

    await versions(page).getByRole("button", { name: /^v1/ }).click();
    await expect(page).toHaveURL(/\/v1$/);
    await expect(editor(page)).toContainText("noisyWaveformSketch");

    await versions(page).getByRole("button", { name: /^v2/ }).click();
    await expect(page).toHaveURL(/\/v2$/);
    await expect(editor(page)).toContainText("only in v2");
    await expect(editor(page)).not.toContainText("noisyWaveformSketch");

    await versions(page).getByRole("button", { name: /^v1/ }).click();
    await expect(page).toHaveURL(/\/v1$/);
    await expect(editor(page)).toContainText("noisyWaveformSketch");
    await expect(editor(page)).not.toContainText("only in v2");
});

test("keeps an edit made just before leaving", async ({ page }) => {
    await openSketch(page, "Noisy Waveform");
    await editor(page).click();
    await page.keyboard.press("End");
    await page.keyboard.type("\n// last-second edit\n");
    await page.getByRole("link", { name: "Home" }).click();

    // The edit also makes it the most recent sketch.
    await expect(page.getByRole("link").first()).toContainText(
        "Noisy Waveform"
    );
    await page.getByRole("link", { name: "Noisy Waveform" }).click();
    await expect(editor(page)).toContainText("last-second edit");
});

test("canvas only hides everything else without moving or restarting", async ({
    page,
}) => {
    await openSketch(page, "Noisy Waveform");
    const canvasOnly = page.getByRole("button", { name: "Canvas only" });
    const before = await canvasOnly.boundingBox();
    const documentId = () =>
        preview(page)
            .locator("body")
            .evaluate(() => performance.timeOrigin);
    const startedAt = await documentId();

    await canvasOnly.click();
    const showCode = page.getByRole("button", { name: "Show code" });
    expect(await showCode.boundingBox()).toEqual(before);
    await expect(versions(page)).toBeHidden();
    await expect(page.getByRole("group", { name: "Files" })).toBeHidden();

    // Shortcuts still work while the sketch itself has focus.
    await preview(page).locator("canvas").click();
    await page.keyboard.press("ControlOrMeta+b");
    await expect(versions(page)).toBeVisible();
    expect(await documentId()).toBe(startedAt);
});

test("shows a grid over the sketch, including in canvas only", async ({
    page,
}) => {
    await openSketch(page, "Noisy Waveform");
    const grid = page.getByTestId("canvas-grid");
    await expect(grid).toHaveCount(0);

    await page.getByRole("button", { name: "More" }).click();
    await page.getByRole("menuitem", { name: "Show grid" }).click();
    await expect(grid).toBeVisible();
    const canvasBox = await preview(page).locator("canvas").boundingBox();
    expect(await grid.boundingBox()).toEqual(canvasBox);

    await page.getByRole("button", { name: "Canvas only" }).click();
    await expect(grid).toBeVisible();

    await preview(page).locator("canvas").click();
    await page.keyboard.press("ControlOrMeta+'");
    await expect(grid).toHaveCount(0);
});

test("pauses and resumes the sketch", async ({ page }) => {
    await openSketch(page, "Noisy Waveform");
    // The demos draw once, so this needs a sketch that keeps going.
    await replaceCode(
        page,
        "function setup() { createCanvas(120, 80); }\nfunction draw() {}"
    );
    await expect(preview(page).locator("canvas")).toHaveAttribute(
        "style",
        /width: 120px/
    );
    const frames = () =>
        preview(page)
            .locator("body")
            .evaluate(
                () => (window as unknown as { frameCount: number }).frameCount
            );

    await page.getByRole("button", { name: "Pause" }).click();
    await expect(page.getByText("Paused")).toBeVisible();
    await page.waitForTimeout(100);
    const paused = await frames();
    await page.waitForTimeout(300);
    expect(await frames()).toBe(paused);

    await page.getByRole("button", { name: "Play" }).click();
    await expect.poll(frames).toBeGreaterThan(paused);
});

test("goes to the line of a type error from canvas only", async ({ page }) => {
    await openSketch(page, "Grid pattern");
    await editor(page).click();
    await page.keyboard.press("End");
    await page.keyboard.type("\nconst oops: number = missing;\n");
    await page.getByRole("button", { name: "Canvas only" }).click();

    const error = page.getByRole("button", { name: /Go to line/ });
    await expect(error).toContainText(/sketch\.ts, line \d+/);
    await error.click();
    await expect(versions(page)).toBeVisible();
    await expect(
        page
            .locator(
                ".monaco-editor textarea, .monaco-editor .native-edit-context"
            )
            .first()
    ).toBeFocused();
});

test("closes the editor's search with the mouse", async ({ page }) => {
    await openSketch(page, "Grid pattern");
    await editor(page).click();
    await page.keyboard.press("Control+F");

    const search = page.locator(".monaco-editor .find-widget");
    const close = search.getByRole("button", { name: /^Close/ });
    await expect(search).toHaveClass(/visible/);
    await close.hover();

    const tooltip = page.locator(".workbench-hover");
    await expect(tooltip).toContainText("Close");
    // The split pane must not cut the tooltip off or push it over the button.
    await expect(tooltip).toBeInViewport({ ratio: 1 });
    await close.click({ timeout: 2000 });
    await expect(search).not.toHaveClass(/visible/);
});

test("keeps showing an error thrown while the sketch loads", async ({
    page,
}) => {
    await openSketch(page, "Noisy Waveform");
    await replaceCode(
        page,
        "function setup() { createCanvas(120, 80); }\nmissing.call();"
    );

    const error = page.getByRole("alert").filter({ hasText: "missing" });
    await expect(error).toBeVisible();
    // The sketch still starts, which must not hide the error.
    await expect(preview(page).locator("canvas")).toHaveAttribute(
        "style",
        /width: 120px/
    );
    await expect(error).toBeVisible();
});

test("backs up, clears and restores everything", async ({ page }) => {
    await page.goto("/projects");
    await page.getByRole("button", { name: "Not backed up" }).click();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: /Back up to a file/ }).click();
    const backupPath = await (await download).path();

    await page.getByRole("button", { name: /Clear everything/ }).click();
    await page.getByRole("button", { name: "Delete everything" }).click();
    await expect(page.getByText("No sketches yet")).toBeVisible();

    await page.getByRole("button", { name: "Backed up just now" }).click();
    await page.getByLabel("Backup file").setInputFiles({
        buffer: Buffer.from("{}"),
        mimeType: "application/json",
        name: "wrong.json",
    });
    await expect(page.getByText("is not a p5pg backup")).toBeVisible();
    await page.getByLabel("Backup file").setInputFiles(backupPath);
    await page.getByRole("button", { name: "Replace everything" }).click();
    await expect(
        page.getByRole("link", { name: "Noisy Waveform" })
    ).toBeVisible();
});

test("renames and deletes a sketch from the more menu", async ({ page }) => {
    await openSketch(page, "Noisy Waveform");
    await page.getByRole("button", { name: "More" }).click();
    await page.getByRole("menuitem", { name: "Rename sketch" }).click();
    await page.getByRole("textbox", { name: "Name" }).fill("Wavy");
    await page.getByRole("button", { name: "Rename" }).click();
    await expect(page.getByRole("heading", { name: "Wavy" })).toBeVisible();

    await page.getByRole("button", { name: "More" }).click();
    await page.getByRole("menuitem", { name: "Delete sketch" }).click();
    await page.getByRole("button", { name: "Delete sketch" }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(
        page.getByRole("link", { name: "Grid pattern" })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Wavy" })).toHaveCount(0);
});

test("opens a sketch from the command palette", async ({ page }) => {
    await page.goto("/projects");
    await expect(
        page.getByRole("link", { name: "Noisy Waveform" })
    ).toBeVisible();
    await page.keyboard.press("ControlOrMeta+p");
    await page.getByRole("combobox").fill("grid");
    await page.keyboard.press("Enter");
    await expect(
        page.getByRole("heading", { name: "Grid pattern" })
    ).toBeVisible();
});

test("leaves the editor its Ctrl+K chords", async ({ page }) => {
    // Monaco reads the user agent, which is Windows, and the app the platform.
    await page.addInitScript(() => {
        Object.defineProperty(navigator, "platform", { value: "Win32" });
    });
    await openSketch(page, "Grid pattern");
    const folded = page.locator(".monaco-editor .inline-folded");
    const consoleButton = page.getByRole("button", {
        exact: true,
        name: "Console",
    });
    const consolePressed = await consoleButton.getAttribute("aria-pressed");
    expect(consolePressed).not.toBeNull();
    await editor(page).click();

    await page.keyboard.press("Control+K");
    await page.keyboard.press("Control+0");
    await expect(folded).not.toHaveCount(0);

    // Ctrl+J alone toggles the console, but not as the end of a chord.
    await page.keyboard.press("Control+K");
    await page.keyboard.press("Control+J");
    await expect(folded).toHaveCount(0);
    await expect(consoleButton).toHaveAttribute(
        "aria-pressed",
        String(consolePressed)
    );

    await page.keyboard.press("Control+J");
    await expect(consoleButton).not.toHaveAttribute(
        "aria-pressed",
        String(consolePressed)
    );

    await page.keyboard.press("Control+P");
    await expect(page.getByRole("combobox")).toBeVisible();
});

test("stays usable while a sketch floods the console", async ({ page }) => {
    await openSketch(page, "Noisy Waveform");
    await editor(page).click();
    await page.keyboard.press("End");
    await page.keyboard.type(
        '\nsetInterval(() => { for (let i = 0; i < 15; i++) console.log("flood"); }, 10);\n'
    );
    await page.getByRole("button", { exact: true, name: "Console" }).click();
    await expect(page.getByText(/×\d{3,}/)).toBeVisible();
    await page.getByRole("button", { name: "Canvas only" }).click();
    await expect(versions(page)).toBeHidden();
});

test("imports between files in the preview, editor and export", async ({
    context,
    page,
}, testInfo) => {
    await openSketch(page, "Grid pattern");

    await page.getByRole("button", { name: "New file" }).click();
    const files = page.getByRole("group", { name: "Files" });
    const newTab = files.getByRole("button", { name: /^sketch-2\.ts$/ });
    await expect(newTab).toHaveAttribute("aria-current", "true");
    await expect(editor(page)).not.toContainText("gridPatternSketch");
    await replaceCode(
        page,
        "export const size: number = 120;\nexport class Box { width = size; }\nconst own = 1;\nexport default own;"
    );

    await files.getByRole("button", { name: /^sketch\.ts$/ }).click();
    await expect(editor(page)).toContainText("gridPatternSketch");
    await replaceCode(
        page,
        'import own, { Box, size as renamed } from "./sketch-2";\nconst size: number = own + 79;\nfunction setup(): void { createCanvas(new Box().width, size); console.log("sizes", renamed, size); }'
    );

    await expect(page.getByText("sizes 120 80")).toBeVisible();
    await expect(preview(page).locator("canvas")).toHaveAttribute(
        "style",
        /width: 120px; height: 80px/
    );
    // Long enough for the editor's own checker to flag the import.
    await page.waitForTimeout(1500);
    await expect(page.locator(".squiggly-error")).toHaveCount(0);

    await page.getByRole("button", { name: /more/i }).click();
    const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("menuitem", { name: "Export zip" }).click(),
    ]);
    const zip = await JSZip.loadAsync(await readFile(await download.path()));
    for (const name of ["index.html", "p5.min.js"]) {
        const contents = await zip.file(name)!.async("nodebuffer");
        await writeFile(testInfo.outputPath(name), contents);
    }

    await context.setOffline(true);
    const exported = await context.newPage();
    const errors: string[] = [];
    exported.on("pageerror", (error) => errors.push(error.message));
    await exported.goto(`file://${testInfo.outputPath("index.html")}`);
    await expect(exported.locator("canvas")).toHaveAttribute(
        "style",
        /width: 120px; height: 80px/
    );
    expect(errors).toEqual([]);
});

test("goes to a definition in another file and back", async ({ page }) => {
    await openSketch(page, "Grid pattern");
    const files = page.getByRole("group", { name: "Files" });
    const sketchTab = files.getByRole("button", { name: /^sketch\.ts$/ });
    const helperTab = files.getByRole("button", { name: /^sketch-2\.ts$/ });

    await page.getByRole("button", { name: "New file" }).click();
    await expect(helperTab).toHaveAttribute("aria-current", "true");
    await replaceCode(page, "export function boxSize() { return 120; }");
    await sketchTab.click();
    await expect(editor(page)).toContainText("gridPatternSketch");
    await replaceCode(
        page,
        'import { boxSize } from "./sketch-2";\nfunction setup() { createCanvas(boxSize(), 80); }'
    );

    await page
        .locator(".view-line", { hasText: "createCanvas" })
        .getByText("boxSize")
        .click({ modifiers: ["Control"] });
    // The first lookup waits for the TypeScript worker to start.
    await expect(helperTab).toHaveAttribute("aria-current", "true", {
        timeout: 15000,
    });
    await expect(editor(page)).toContainText("return 120");

    await sketchTab.click();
    await expect(editor(page)).toContainText("createCanvas");
});
