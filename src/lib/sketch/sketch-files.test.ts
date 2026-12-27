import { describe, it, expect } from "vitest";
import { SketchFiles } from "@/lib/sketch/sketch-files";

describe("SketchFiles", () => {
    it("returns the same fingerprint for identical inputs", () => {
        const files = [{ content: "function setup() {}", name: "sketch.js" }];

        const first = SketchFiles.getFingerprint(files);
        const second = SketchFiles.getFingerprint(files);

        expect(first).toBe(second);
    });

    it("returns different fingerprints for different file content", () => {
        const filesA = [{ content: "function setup() {}", name: "sketch.js" }];
        const filesB = [{ content: "function draw() {}", name: "sketch.js" }];

        expect(SketchFiles.getFingerprint(filesA)).not.toBe(
            SketchFiles.getFingerprint(filesB)
        );
    });

    it("returns different fingerprints for different file names", () => {
        const filesA = [{ content: "x", name: "a.js" }];
        const filesB = [{ content: "x", name: "b.js" }];

        expect(SketchFiles.getFingerprint(filesA)).not.toBe(
            SketchFiles.getFingerprint(filesB)
        );
    });

    it("is order-independent (files sorted by name)", () => {
        const filesA = [
            { content: "a", name: "a.js" },
            { content: "b", name: "b.js" },
        ];
        const filesB = [
            { content: "b", name: "b.js" },
            { content: "a", name: "a.js" },
        ];

        expect(SketchFiles.getFingerprint(filesA)).toBe(
            SketchFiles.getFingerprint(filesB)
        );
    });

    it("returns different fingerprints when a file is added", () => {
        const one = [{ content: "x", name: "a.js" }];
        const two = [
            { content: "x", name: "a.js" },
            { content: "y", name: "b.js" },
        ];

        expect(SketchFiles.getFingerprint(one)).not.toBe(
            SketchFiles.getFingerprint(two)
        );
    });

    it("names a new file after the first free number", () => {
        expect(SketchFiles.getNextName([{ name: "sketch.ts" }])).toBe(
            "sketch-2.ts"
        );
        expect(
            SketchFiles.getNextName([
                { name: "sketch-2.ts" },
                { name: "sketch-4.ts" },
            ])
        ).toBe("sketch-3.ts");
    });

    it("falls back to the first file when none is marked as the entry", () => {
        const helper = { isEntry: false, name: "helper.ts" };
        const sketch = { isEntry: true, name: "sketch.ts" };

        expect(SketchFiles.getEntry([helper, sketch])).toBe(sketch);
        expect(SketchFiles.getEntry([helper])).toBe(helper);
        expect(SketchFiles.getEntry([])).toBeUndefined();
    });

    it("rejects names that would break the editor or the export", () => {
        const others = [{ name: "helper.ts" }];

        expect(SketchFiles.getNameProblem("lib/a.ts", others)).toMatch(/slash/);
        expect(SketchFiles.getNameProblem("lib\\a.ts", others)).toMatch(
            /slash/
        );
        expect(SketchFiles.getNameProblem("Index.html", others)).toMatch(
            /Exports/
        );
        expect(SketchFiles.getNameProblem("helper.ts", others)).toMatch(
            /already/
        );
        expect(SketchFiles.getNameProblem("a.ts", others)).toBeNull();
    });
});
