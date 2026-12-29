import type { NoisyPointOptions } from "./noisy-point";
import { noisyPoint } from "./noisy-point";

type NoisyCircleOptions = {
    /** Angle to distribute points at */
    angleStep?: number;
    /** Width of the circle */
    diameter: number;
    /** x-coordinate of the circle */
    x: number;
    /** y-coordinate of the circle */
    y: number;
} & Pick<NoisyPointOptions, "amplitude" | "noiseIncrement" | "noiseSeed">;

export function noisyCircle(options: NoisyCircleOptions, layer?: p5.Graphics) {
    const {
        angleStep = 5,
        diameter,
        x: centerX,
        y: centerY,
        ...pointOptions
    } = options;
    const radius = diameter / 2;

    for (let angle = 0; angle < 360; angle += angleStep) {
        const circleRadians = radians(angle);
        const x = centerX + radius * cos(circleRadians);
        const y = centerY + radius * sin(circleRadians);

        noisyPoint({ x, y, ...pointOptions }, layer);
    }
}
