import { describe, expect, it } from "vitest";
import { SketchErrors } from "@/lib/sketch/sketch-errors";

describe("SketchErrors", () => {
    it("splits a type error into its location and message", () => {
        expect(
            SketchErrors.parse("sketch.ts:12:5 — Cannot find name 'foo'.")
        ).toEqual({
            location: { column: 5, fileName: "sketch.ts", line: 12 },
            message: "Cannot find name 'foo'.",
            moreCount: 0,
        });
    });

    it("counts the errors after the first, ignoring wrapped detail lines", () => {
        const parsed = SketchErrors.parse(
            "a.ts:1:1 — One\n  more detail\nb.ts:2:2 — Two"
        );

        expect(parsed.location?.fileName).toBe("a.ts");
        expect(parsed.moreCount).toBe(1);
    });

    it("keeps a runtime error whole", () => {
        expect(SketchErrors.parse("x is not defined")).toEqual({
            location: null,
            message: "x is not defined",
            moreCount: 0,
        });
    });

    it("parses what it formats", () => {
        const location = { column: 5, fileName: "sketch.ts", line: 12 };
        const text = SketchErrors.format({ ...location, message: "Oops" });

        expect(SketchErrors.parse(text).location).toEqual(location);
    });
});
