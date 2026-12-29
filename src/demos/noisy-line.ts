export type NoisyLineOptions = {
    /** Max perpendicular displacement from the straight line */
    amplitude?: number;
    /** How much the noise seed advances per step — higher = more chaotic */
    noiseIncrement?: number;
    /** Optional starting noise seed offset */
    noiseSeed?: number;
    /** Max random extra distance added to each step */
    stepJitter?: number;
    /** Base distance between sample points along the line */
    stepSize?: number;
    /** Start point of the line */
    x1: number;
    /** End point of the line */
    x2: number;
    y1: number;
    y2: number;
};

export function noisyLine(options: NoisyLineOptions, layer?: p5.Graphics) {
    const context = layer ?? window;
    const {
        amplitude = 10,
        noiseIncrement = 0.2,
        noiseSeed: initialNoiseSeed = random(10),
        stepSize = 1,
        stepJitter = stepSize * 2,
        x1,
        x2,
        y1,
        y2,
    } = options;

    const deltaX = x2 - x1;
    const deltaY = y2 - y1;
    const targetDistance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    if (targetDistance === 0) {
        return;
    }

    // Unit direction along the line
    const forwardX = deltaX / targetDistance;
    const forwardY = deltaY / targetDistance;

    // Unit perpendicular (rotated 90° clockwise)
    const perpendicularX = -forwardY;
    const perpendicularY = forwardX;

    let traveledDistance = 0;
    let lastX = x1;
    let lastY = y1;
    let noiseSeed = initialNoiseSeed;

    while (traveledDistance < targetDistance) {
        // Base position along the straight line
        const bx = x1 + forwardX * traveledDistance;
        const by = y1 + forwardY * traveledDistance;

        // Perpendicular jitter signed by noise
        const offset = map(noise(noiseSeed), 0, 1, -amplitude, amplitude);
        const x = bx + perpendicularX * offset;
        const y = by + perpendicularY * offset;

        context.line(lastX, lastY, x, y);

        lastX = x;
        lastY = y;
        noiseSeed += noiseIncrement;
        traveledDistance += stepSize + random(stepJitter);
    }

    // Snap final segment to the exact endpoint
    context.line(lastX, lastY, x2, y2);
}
