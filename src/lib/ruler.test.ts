import { describe, expect, it } from "vitest";
import { Ruler } from "@/lib/ruler";

function labels(size: number, displaySize: number): number[] {
    return Ruler.getTicks(size, displaySize)
        .filter((tick) => tick.isMajor)
        .map((tick) => tick.value);
}

describe("Ruler", () => {
    it("labels a 400px sketch at actual size every 50px, ends included", () => {
        expect(labels(400, 400)).toEqual([
            0, 50, 100, 150, 200, 250, 300, 350, 400,
        ]);
    });

    it("spreads labels out when the canvas is shrunk", () => {
        expect(labels(1000, 300)).toEqual([0, 200, 400, 600, 800, 1000]);
    });
});
