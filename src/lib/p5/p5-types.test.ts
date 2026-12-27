import { describe, expect, it } from "vitest";
import { P5Types } from "@/lib/p5/p5-types";

describe("P5Types", () => {
    it("includes core p5 declarations", () => {
        expect(P5Types.globals).toContain("function createCanvas");
        expect(P5Types.globals).toContain("function background");
        expect(P5Types.globals).toContain("function fill");
        expect(P5Types.globals).toContain("function stroke");
        expect(P5Types.globals).toContain("function push");
        expect(P5Types.globals).toContain("function pop");
    });

    it('wraps the module types for import("p5")', () => {
        const declaration = P5Types.getAmbientModule();

        expect(declaration).toContain('declare module "p5" {');
        expect(declaration).not.toContain("export as namespace p5");
    });
});
