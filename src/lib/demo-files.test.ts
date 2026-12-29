import { first, map, sortBy } from "lodash-es";
import { describe, expect, it } from "vitest";
import { DemoFiles } from "@/lib/demo-files";

describe("DemoFiles", () => {
    it("collects the sketch and what it imports, directly or not", () => {
        const files = DemoFiles.collect("grid-pattern");

        expect(first(files)).toMatchObject({
            isEntry: true,
            name: "sketch.ts",
        });
        expect(files.filter((file) => file.isEntry === true)).toHaveLength(1);
        // Only quadrant.ts imports noise-point.ts.
        expect(sortBy(map(files, "name"))).toEqual([
            "noise-point.ts",
            "noisy-line.ts",
            "point.ts",
            "quadrant.ts",
            "range.ts",
            "sketch.ts",
        ]);
    });

    it("names the file that is missing", () => {
        expect(() => DemoFiles.collect("gone")).toThrow(
            "There is no src/demos/gone-sketch.ts"
        );
    });
});
