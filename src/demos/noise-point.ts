import type { Point } from "./point";
import { Quadrant } from "./quadrant";

export type NoisePointOptions = {
    amplitude?: number;
    noiseIncrement?: number;
    seed: number;
    x: number;
    y: number;
};

export type NoisePointResult = { nextSeed: number; point: Point };

/**
 * Jitters a point using Perlin noise — angle from one noise sample, distance
 * from the next. Returns the displaced point and the advanced seed so callers
 * can chain multiple samples without correlation.
 */
export function noisePoint(options: NoisePointOptions): NoisePointResult {
    const { amplitude = 5, noiseIncrement = 0.3, seed, x, y } = options;
    const angle = noise(seed) * TWO_PI;
    const distance = map(noise(seed + noiseIncrement), 0, 1, 0, amplitude);

    return {
        nextSeed: seed + noiseIncrement * 2,
        point: {
            x: x + cos(angle) * distance,
            y: y + sin(angle) * distance,
        },
    };
}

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
