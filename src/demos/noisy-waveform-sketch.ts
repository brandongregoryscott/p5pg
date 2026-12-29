import { noisyLine } from "./noisy-line";

const WIDTH = 500;

const HEIGHT = 500;

function setup() {
    createCanvas(WIDTH, HEIGHT);
}

function draw() {
    background(240);
    frameRate(1);
    noLoop();
    noisyWaveformSketch({ x: 0, y: 0 });
}

type SketchOptions = {
    x: number;
    y: number;
};

function noisyWaveformSketch(options: SketchOptions) {
    const { x: sketchX, y: sketchYStart } = options;
    const sketchWidth = WIDTH;
    const sketchHeight = HEIGHT;

    push();

    beginClip();
    rect(sketchX, sketchYStart, sketchWidth, sketchHeight);
    endClip();

    for (
        let sketchY = sketchYStart - sketchHeight / 2;
        sketchY < HEIGHT;
        sketchY += 4
    ) {
        noisyLine({
            x1: sketchX,
            y1: sketchY,
            x2: WIDTH,
            y2: sketchY,
            stepSize: 1,
            stepJitter: random([1, 5, 10, 20]),
            amplitude: 40,
            noiseIncrement: 0.1,
            noiseSeed: random([5, 15, 30, 50]),
        });
    }

    pop();
}
