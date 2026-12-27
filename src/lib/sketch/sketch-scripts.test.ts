import { afterEach, describe, expect, it, vi } from "vitest";
import { Preview } from "@/lib/sketch/preview";
import { SketchScripts } from "@/lib/sketch/sketch-scripts";

type Sources = Record<string, string>;

async function run(sources: Sources): Promise<unknown[]> {
    const files = Object.entries(sources).map(([name, content], order) => ({
        content,
        isEntry: name.startsWith("sketch."),
        name,
        order,
    }));
    const { syntaxErrors, transpiled } = await Preview.transpile(files);

    expect(syntaxErrors).toEqual([]);

    const reported: unknown[] = [];

    vi.stubGlobal("report", (value: unknown) => reported.push(value));

    const page = new DOMParser().parseFromString(
        SketchScripts.build(files, transpiled),
        "text/html"
    );
    const code = [...page.querySelectorAll("script")]
        .map((script) => script.textContent)
        .join("\n");

    new Function(code)();

    return reported;
}

describe("SketchScripts", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        Reflect.deleteProperty(window, "setup");
        Reflect.deleteProperty(window, "helper");
    });

    it("gives each module its own scope", async () => {
        const reported = await run({
            "a.ts": "const size: number = 1; export const first = size;",
            "b.ts": "const size: number = 2; export const second = size;",
            "sketch.ts":
                'import { first } from "./a"; import { second } from "./b"; const size = 3; report([first, second, size]);',
        });

        expect(reported).toEqual([[1, 2, 3]]);
    });

    it("supports renamed, default, namespace, multi-line and re-exported imports", async () => {
        const reported = await run({
            "all.ts": 'export { size as length } from "./shapes";',
            "shapes.js":
                "export const size = 1;\nexport default function area() { return 2; }",
            "sketch.ts": `import area, {
    size as renamed,
} from "./shapes";
import * as shapes from "./shapes.js";
import { length } from "./all.ts";
report([renamed, area(), shapes.size, length]);`,
        });

        expect(reported).toEqual([[1, 2, 1, 1]]);
    });

    it("runs a module once, before its importer, and only if imported", async () => {
        const reported = await run({
            "b.js": 'import "./c"; report("b");',
            "c.js": 'report("c"); export {};',
            "sketch.js": 'import "./b"; import "./c"; report("sketch");',
            "unused.js": 'report("unused"); export {};',
        });

        expect(reported).toEqual(["c", "b", "sketch"]);
    });

    it("sees later changes to an imported variable", async () => {
        const reported = await run({
            "sketch.js":
                'import { add, count } from "./state"; add(); report(count);',
            "state.js":
                "export let count = 0; export function add() { count += 1; }",
        });

        expect(reported).toEqual([1]);
    });

    it("handles circular imports", async () => {
        const reported = await run({
            "a.js": 'import { b } from "./b"; export const a = () => b();',
            "b.js": 'import { a } from "./a"; export const b = () => typeof a;',
            "sketch.js": 'import { a } from "./a"; report(a());',
        });

        expect(reported).toEqual(["function"]);
    });

    it("puts only the entry module's functions on window", async () => {
        await run({
            "helper.js": "export function helper() {}",
            "sketch.js":
                'import { helper } from "./helper"; function setup() { helper(); }',
        });
        expect(window).toHaveProperty("setup");
        expect(window).not.toHaveProperty("helper");
    });

    it("shares top-level names between files that aren't modules", async () => {
        const reported = await run({
            "helper.js": "const size = 4; class Shape {}",
            "sketch.ts": "report([size, typeof Shape]);",
        });

        expect(reported).toEqual([[4, "function"]]);
    });

    it("lets a module import a plain script and p5", async () => {
        vi.stubGlobal("p5", "the p5 constructor");

        const reported = await run({
            "plain.js": 'report("plain");',
            "sketch.js": 'import "./plain"; import p5 from "p5"; report(p5);',
        });

        expect(reported).toEqual(["plain", "the p5 constructor"]);
    });

    it("names the file and import when an import can't be found", async () => {
        await expect(
            run({ "sketch.js": 'import { x } from "./gone"; report(x);' })
        ).rejects.toThrow(
            'sketch.js imports "./gone", but this sketch has no such file'
        );
    });

    it("adds no loader when nothing is a module", () => {
        const files = [
            { content: "draw()", isEntry: true, name: "sketch.js", order: 0 },
        ];

        expect(SketchScripts.build(files, new Map())).toBe(
            "<script>// sketch.js\ndraw()\n</script>"
        );
    });

    it("runs code that has HTML tags in its strings", async () => {
        const reported = await run({
            "sketch.js":
                'report("</script>"); report(`<!--<script>`); report(/<\\/SCRIPT>/.test("</SCRIPT>"));',
        });

        expect(reported).toEqual(["</script>", "<!--<script>", true]);
    });

    it("runs the first file last when none is marked as the entry", () => {
        const files = ["a.js", "b.js"].map((name, order) => ({
            content: "",
            isEntry: false,
            name,
            order,
        }));
        const html = SketchScripts.build(files, new Map());

        expect(html.indexOf("// b.js")).toBeLessThan(html.indexOf("// a.js"));
    });
});
