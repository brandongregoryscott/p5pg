import JSZip from "jszip";
import { sortBy } from "lodash-es";
import { describe, it, expect } from "vitest";
import type { ProjectFile } from "@/lib/types";
import { p5Source } from "@/lib/p5/p5-source";
import { Export } from "@/lib/sketch/export";

function getFile(zip: JSZip, name: string): JSZip.JSZipObject {
    const file = zip.file(name);

    if (file == null) {
        throw new Error(`Expected ${name} in zip`);
    }

    return file;
}

describe("Export", () => {
    const sketchFile: ProjectFile = {
        content: "function setup() { createCanvas(400, 400); }",
        id: "f1",
        isEntry: true,
        name: "sketch.js",
        order: 0,
        projectId: "p1",
        versionId: "v1",
    };

    const helperFile: ProjectFile = {
        content: "function helper() { return 42; }",
        id: "f2",
        isEntry: false,
        name: "utils.js",
        order: 1,
        projectId: "p1",
        versionId: "v1",
    };

    const sampleFiles = [sketchFile, helperFile];

    it("includes the page, the sources and p5's license", async () => {
        const blob = await Export.toZip(sampleFiles, "Test");
        const zip = await JSZip.loadAsync(blob);

        const files = Object.keys(zip.files);

        expect(sortBy(files)).toEqual([
            "index.html",
            "p5.license.txt",
            "p5.min.js",
            "sketch.js",
            "utils.js",
        ]);
    });

    it("escapes the project name in the title", async () => {
        const blob = await Export.toZip(sampleFiles, "a</title><b>");
        const zip = await JSZip.loadAsync(blob);
        const html = await getFile(zip, "index.html").async("string");

        expect(html).toContain("<title>a&lt;/title&gt;&lt;b&gt; —");
    });

    it("bundles the same p5.js the preview runs", async () => {
        const blob = await Export.toZip(sampleFiles, "Test");
        const zip = await JSZip.loadAsync(blob);
        const html = await getFile(zip, "index.html").async("string");

        expect(html).toContain('<script src="p5.min.js"></script>');
        expect(html).not.toContain("https://");
        expect(await getFile(zip, "p5.min.js").async("string")).toBe(p5Source);
    });

    it("connects modules in index.html and keeps the source files as written", async () => {
        const helper = "export const size = 200;";
        const sketch =
            'import { size } from "./utils";\nfunction setup() { createCanvas(size, size); }';
        const blob = await Export.toZip(
            [
                { ...sketchFile, content: sketch },
                { ...helperFile, content: helper },
            ],
            "Test"
        );
        const zip = await JSZip.loadAsync(blob);
        const html = await getFile(zip, "index.html").async("string");

        expect(html).toContain('__sketch.define("utils.js"');
        expect(html).toContain('__sketch.start("sketch.js")');
        expect(html).not.toMatch(/^(import|export)\s/m);
        expect(await getFile(zip, "sketch.js").async("string")).toBe(sketch);
        expect(await getFile(zip, "utils.js").async("string")).toBe(helper);
    });
});
