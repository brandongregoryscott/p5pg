import { range } from "lodash-es";

type RulerTick = {
    isMajor: boolean;
    /** Position along the ruler, from 0 to 1. */
    offset: number;
    value: number;
};

const MAJOR_STEPS = [10, 20, 50, 100, 200, 500];

const MAX_MAJOR_STEP = 1000;

const MIN_LABEL_GAP_PX = 48;

const MINOR_PER_MAJOR = 5;

class Ruler {
    /** Ticks for a ruler of `size` sketch pixels drawn `displaySize` wide. */
    static getTicks(size: number, displaySize: number): RulerTick[] {
        const scale = displaySize / size;
        const majorStep =
            MAJOR_STEPS.find((step) => step * scale >= MIN_LABEL_GAP_PX) ??
            MAX_MAJOR_STEP;
        const minorStep = majorStep / MINOR_PER_MAJOR;

        return range(0, size + 1, minorStep).map((value) => ({
            isMajor: value % majorStep === 0,
            offset: value / size,
            value,
        }));
    }
}

export type { RulerTick };
export { Ruler };
