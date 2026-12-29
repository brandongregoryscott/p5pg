import type { NoisyLineOptions } from "./noisy-line";
import { noisePointInQuadrant } from "./noise-point";
import { noisyLine } from "./noisy-line";
import { Quadrant } from "./quadrant";
import { range } from "./range";

const WIDTH = 500;

const HEIGHT = 500;

function setup() {
    createCanvas(WIDTH, HEIGHT);
}

function draw() {
    background(240);
    frameRate(1);
    noLoop();
    gridPatternSketch({ x: 0, y: 0 });
}

type SketchOptions = {
    x: number;
    y: number;
};

function gridPatternSketch(options: SketchOptions) {
    const { x: sketchX, y: sketchY } = options;
    const sketchWidth = WIDTH;
    const sketchHeight = HEIGHT;

    push();
    beginClip();
    rect(sketchX, sketchY, sketchWidth, sketchHeight);
    endClip();

    translate(sketchX, sketchY);

    const center = sketchWidth / 2;

    let seed = center;

    let points = Object.values(Quadrant).map((quadrant) => {
        const { nextSeed, point } = noisePointInQuadrant({
            quadrant,
            seed,
            canvasHeight: sketchHeight,
            canvasWidth: sketchWidth,
            amplitude: 25,
            noiseIncrement: 5,
        });

        seed = nextSeed;

        return { ...point, quadrant };
    });

    const lineOptions: Partial<NoisyLineOptions> = {
        amplitude: 3,
        noiseSeed: 3,
        noiseIncrement: 0.25,
        stepSize: 3,
    };

    const offshootDistances = [50, 75, 100];

    points.forEach(({ x, y, quadrant }) => {
        const isHorizontal =
            quadrant === Quadrant.TopLeft || quadrant === Quadrant.BottomRight;

        if (isHorizontal) {
            // Primary horizontal line
            noisyLine({
                x1: 0,
                x2: sketchWidth,
                y1: y,
                y2: y,
                ...lineOptions,
            });

            for (const offshootIndex of range(2)) {
                const offset = random(offshootDistances);
                const xPosition = { x1: x + offset, x2: x + offset };
                const yDownPosition = { y1: y, y2: sketchHeight };
                const yUpPosition = { y1: 0, y2: y };
                const isUp = offshootIndex % 2 === 0;

                noisyLine({
                    ...xPosition,
                    ...(isUp ? yUpPosition : yDownPosition),
                    ...lineOptions,
                });
            }

            return;
        }

        noisyLine({
            x1: x,
            x2: x,
            y1: 0,
            y2: sketchHeight,
            ...lineOptions,
        });

        for (const offshootIndex of range(2)) {
            const offset = random(offshootDistances);
            const yPosition = { y1: y + offset, y2: y + offset };
            const xLeftPosition = { x1: x, x2: sketchWidth };
            const xRightPosition = { x1: 0, x2: x };
            const isLeft = offshootIndex % 2 === 0;

            noisyLine({
                ...yPosition,
                ...(isLeft ? xLeftPosition : xRightPosition),
                ...lineOptions,
            });
        }
    });

    pop();
}
