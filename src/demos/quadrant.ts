import type { NoisePointResult } from "./noise-point";
import { noisePoint } from "./noise-point";

type ObjectValues<T extends Record<string, unknown>> = T[keyof T];

export const Quadrant = {
    BottomLeft: "bottom-left",
    BottomRight: "bottom-right",
    TopLeft: "top-left",
    TopRight: "top-right",
} as const;

export type Quadrant = ObjectValues<typeof Quadrant>;

export type NoisePointInQuadrantOptions = {
    amplitude?: number;
    /** Height of the canvas the quadrant sits in */
    canvasHeight: number;
    /** Width of the canvas the quadrant sits in */
    canvasWidth: number;
    noiseIncrement?: number;
    quadrant: Quadrant;
    seed: number;
};

export function noisePointInQuadrant(
    options: NoisePointInQuadrantOptions
): NoisePointResult {
    const {
        amplitude,
        canvasHeight,
        canvasWidth,
        noiseIncrement,
        quadrant,
        seed,
    } = options;

    const halfW = canvasWidth / 2;
    const halfH = canvasHeight / 2;

    let x: number;
    let y: number;

    switch (quadrant) {
        case Quadrant.BottomLeft:
            x = halfW / 2;
            y = halfH + halfH / 2;
            break;
        case Quadrant.BottomRight:
            x = halfW + halfW / 2;
            y = halfH + halfH / 2;
            break;
        case Quadrant.TopLeft:
            x = halfW / 2;
            y = halfH / 2;
            break;
        case Quadrant.TopRight:
            x = halfW + halfW / 2;
            y = halfH / 2;
            break;
    }

    return noisePoint({ amplitude, noiseIncrement, seed, x, y });
}
