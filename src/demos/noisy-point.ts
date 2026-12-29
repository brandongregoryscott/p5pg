import { noisePoint } from "./noise-point";

export type NoisyPointOptions = {
    /** Max distance a sub-point can stray from the center */
    amplitude?: number;
    /** Number of sub-points drawn */
    density?: number;
    /** How much the noise seed advances per sub-point — higher = more chaotic */
    noiseIncrement?: number;
    /** Optional starting noise seed offset */
    noiseSeed?: number;
    /** Stroke weight for each sub-point dot */
    pointWeight?: number;
    /** Center x-coordinate */
    x: number;
    /** Center y-coordinate */
    y: number;
};

export function noisyPoint(options: NoisyPointOptions, layer?: p5.Graphics) {
    const context = layer ?? window;
    const {
        amplitude = 5,
        density = 8,
        noiseIncrement = 0.3,
        noiseSeed: initialNoiseSeed = random(10),
        pointWeight = 1,
        x,
        y,
    } = options;

    context.push();
    context.strokeWeight(pointWeight);

    let noiseSeed = initialNoiseSeed;

    for (let iteration = 0; iteration < density; iteration++) {
        const { nextSeed, point } = noisePoint({
            amplitude,
            noiseIncrement,
            seed: noiseSeed,
            x,
            y,
        });

        noiseSeed = nextSeed;

        context.point(point.x, point.y);
    }

    context.pop();
}
