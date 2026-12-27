import { first } from "lodash-es";
import { describe, it, expect } from "vitest";
import type { TranspileInput } from "@/lib/sketch/preview";
import type { SketchFile } from "@/lib/sketch/sketch-scripts";
import { p5Source } from "@/lib/p5/p5-source";
import { Preview } from "@/lib/sketch/preview";

describe("Preview", () => {
    describe("buildHtml", () => {
        const emptyTranspiled = new Map();

        it("includes p5 source in a script tag", () => {
            const html = Preview.buildHtml({
                files: [],
                transpiled: emptyTranspiled,
            });

            expect(html).toContain(`<script>${p5Source}</script>`);
        });

        it("puts entry file last in script order", () => {
            const files: SketchFile[] = [
                {
                    content: "// utils",
                    isEntry: false,
                    name: "utils.js",
                    order: 0,
                },
                {
                    content: "// entry",
                    isEntry: true,
                    name: "sketch.js",
                    order: 1,
                },
            ];
            const transpiled = new Map([
                ["utils.js", { code: "// utils" }],
                ["sketch.js", { code: "// entry" }],
            ]);

            const html = Preview.buildHtml({
                files,
                transpiled,
            });

            const utilsIndex = html.indexOf("// utils.js");
            const sketchIndex = html.indexOf("// sketch.js");

            expect(utilsIndex).toBeLessThan(sketchIndex);
        });

        it("falls back to file content when transpiled map has no entry", () => {
            const files: SketchFile[] = [
                {
                    content: "fallback content",
                    isEntry: true,
                    name: "sketch.js",
                    order: 0,
                },
            ];

            const html = Preview.buildHtml({ files, transpiled: new Map() });

            expect(html).toContain("fallback content");
        });

        it("uses transpiled code over file content when available", () => {
            const files: SketchFile[] = [
                {
                    content: "original ts",
                    isEntry: true,
                    name: "sketch.ts",
                    order: 0,
                },
            ];
            const transpiled = new Map([
                ["sketch.ts", { code: "transpiled js" }],
            ]);

            const html = Preview.buildHtml({
                files,
                transpiled,
            });

            expect(html).toContain("transpiled js");
            expect(html).not.toContain("original ts");
        });
    });

    describe("transpileWithCheck", () => {
        it("passes through JavaScript files without transpilation", async () => {
            const files: TranspileInput[] = [
                {
                    content: "function setup() {}",
                    name: "sketch.js",
                },
            ];

            const { transpiled, typeErrors } =
                await Preview.transpileWithCheck(files);

            expect(typeErrors).toHaveLength(0);
            expect(transpiled.get("sketch.js")).toEqual({
                code: "function setup() {}",
            });
        });

        it("transpiles TypeScript files", async () => {
            const files: TranspileInput[] = [
                {
                    content: "const x: number = 1;",
                    name: "sketch.ts",
                },
            ];

            const { transpiled, typeErrors } =
                await Preview.transpileWithCheck(files);

            expect(typeErrors).toHaveLength(0);

            const result = transpiled.get("sketch.ts");

            expect(result).toBeDefined();

            if (result == null) {
                throw new Error("Transpile result not found");
            }

            expect(result.code).not.toContain(": number");
            expect(result.code).toContain("const x");
        });

        it("catches TypeScript syntax errors", async () => {
            const files: TranspileInput[] = [
                {
                    content: "const x: = ;",
                    name: "bad.ts",
                },
            ];

            const { transpiled, typeErrors } =
                await Preview.transpileWithCheck(files);

            expect(typeErrors.length).toBeGreaterThan(0);

            const result = transpiled.get("bad.ts");

            expect(result?.error).toBeDefined();
        });

        it("reports only syntax errors when there are any", async () => {
            const { typeErrors } = await Preview.transpileWithCheck([
                { content: "const x: = ;", name: "bad.ts" },
                { content: 'const y: number = "text";', name: "mistyped.ts" },
            ]);

            expect(typeErrors.join()).toContain("bad.ts");
            expect(typeErrors.join()).not.toContain("mistyped.ts");
        });

        it("finds type errors, knowing p5 and the browser globals", async () => {
            const { typeErrors } = await Preview.transpileWithCheck([
                {
                    content:
                        'function setup() { createCanvas(window.innerWidth, 10); console.log("hi"); }\nconst y: number = "text";',
                    name: "sketch.ts",
                },
            ]);

            expect(typeErrors).toHaveLength(1);
            expect(first(typeErrors)).toContain("sketch.ts:2:7");
        });

        it("handles mixed JS and TS files", async () => {
            const files: TranspileInput[] = [
                { content: "var x = 1;", name: "lib.js" },
                {
                    content: "const y: number = 2;",
                    name: "main.ts",
                },
            ];

            const { transpiled, typeErrors } =
                await Preview.transpileWithCheck(files);

            expect(typeErrors).toHaveLength(0);
            expect(transpiled.get("lib.js")?.code).toBe("var x = 1;");
            expect(transpiled.get("main.ts")?.code).toBeDefined();
        });
    });

    describe("type-checking imports", () => {
        it("resolves TypeScript, JavaScript and p5 imports", async () => {
            const { typeErrors } = await Preview.transpileWithCheck([
                {
                    content: "export const size: number = 1; const own = 1;",
                    name: "a.ts",
                },
                { content: "export const speed = 2;", name: "b.js" },
                {
                    content:
                        'import p5 from "p5"; import { size as renamed } from "./a"; import { speed } from "./b"; const own = 2; const sum: number = renamed + speed + own; new p5.Vector(sum);',
                    name: "sketch.ts",
                },
            ]);

            expect(typeErrors).toEqual([]);
        });

        it("reports an import that doesn't exist", async () => {
            const { typeErrors } = await Preview.transpileWithCheck([
                {
                    content: 'import { size } from "./gone"; size;',
                    name: "sketch.ts",
                },
            ]);

            expect(typeErrors.join()).toContain("./gone");
        });
    });
});
